from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
import httpx
import os
import json
import math
import threading
from typing import List, Optional
from dotenv import load_dotenv
from openai import OpenAI
from kafka import KafkaConsumer, KafkaProducer

load_dotenv()

app = FastAPI(title="NetPulse AI Service")

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Config IA (Groq / OpenAI — même format) ──────────────────────────────────
ai_client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
)
AI_MODEL = os.getenv("OPENAI_MODEL", "llama-3.3-70b-versatile")

# ─── Config Kafka ─────────────────────────────────────────────────────────────
KAFKA_BOOTSTRAP = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
TOPIC_ALERTS   = "alerts"
TOPIC_ENRICHED = "alerts.enriched"

# ─── URLs des micro-services ──────────────────────────────────────────────────
SUPERVISION_URL = os.getenv("SUPERVISION_URL", "http://localhost:8083")
ALERTES_URL     = os.getenv("ALERTES_URL",     "http://localhost:8085") 
COMMANDES_URL   = os.getenv("COMMANDES_URL",   "http://localhost:8081")

# ─── Seuils RCA ───────────────────────────────────────────────────────────────
SEUIL_ECHEC   = float(os.getenv("RCA_SEUIL_ECHEC",   "20.0"))
SEUIL_CPU     = float(os.getenv("RCA_SEUIL_CPU",     "90.0"))
SEUIL_MEMOIRE = float(os.getenv("RCA_SEUIL_MEMOIRE", "85.0"))

# Mémoire pour le regroupement des alertes (Point 7.2)
RECENT_ALERTS_BUFFER = []

# ─── Modèles Pydantic ─────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    query: str
    userId: Optional[str] = "admin"
    marche: Optional[str] = None

class ChatResponse(BaseModel):
    responseId: str
    timestamp: str
    answerContent: str
    confidenceScore: float
    isRootCauseAnalysis: bool
    relatedServices: List[str]

class RcaResult(BaseModel):
    niveau: str
    causePrincipale: str
    explication: str
    servicesImpactes: List[str]
    marchesImpactes: List[str]

class AlertEvent(BaseModel):
    message: str
    service: Optional[str] = "unknown"

class EnrichedAlert(BaseModel):
    message: str
    service: str
    category: str
    severity: str
    impactScore: float
    incidentId: Optional[str] = None
    timestamp: str

# ─── Kafka Producer ───────────────────────────────────────────────────────────
def get_kafka_producer():
    try:
        return KafkaProducer(
            bootstrap_servers=KAFKA_BOOTSTRAP,
            value_serializer=lambda v: json.dumps(v).encode("utf-8"),
            request_timeout_ms=5000,
            retries=1,
        )
    except Exception:
        return None

# ─── Classification de l'alerte ───────────────────────────────────────────────
def classifier_alerte(message: str) -> dict:
    """
    Appelle le modèle IA (Groq/Llama ou OpenAI/gpt-4.1-mini).
    Retourne : { category, severity }
    """
    try:
        response = ai_client.chat.completions.create(
            model=AI_MODEL,  # ✅ lu depuis .env
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Tu es un expert en supervision télécom. "
                        "Réponds UNIQUEMENT en JSON valide avec : category, severity. "
                        "severity doit être : LOW | MEDIUM | HIGH | CRITICAL. "
                        "Exemple : {\"category\": \"Network\", \"severity\": \"HIGH\"}"
                    )
                },
                {"role": "user", "content": f"Classifie cette alerte : {message}"}
            ],
            temperature=0.1,
        )
        raw = response.choices[0].message.content.strip()
        raw = raw.replace("```json", "").replace("```", "").strip()
        return json.loads(raw)
    except Exception as e:
        print(f"Erreur classification : {e}")
        return {"category": "Unknown", "severity": "MEDIUM"}

# ─── Évaluation de l'impact métier ───────────────────────────────────────────
def evaluer_impact(message: str) -> float:
    """Retourne un score d'impact métier entre 0 et 10."""
    try:
        response = ai_client.chat.completions.create(
            model=AI_MODEL,  # ✅ lu depuis .env
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Tu es un expert en supervision télécom. "
                        "Réponds UNIQUEMENT en JSON valide avec : impactScore (float entre 0 et 10). "
                        "Exemple : {\"impactScore\": 7.5}"
                    )
                },
                {
                    "role": "user",
                    "content": f"Évalue l'impact métier de cette alerte (0=aucun, 10=critique) : {message}"
                }
            ],
            temperature=0.1,
        )
        raw = response.choices[0].message.content.strip()
        raw = raw.replace("```json", "").replace("```", "").strip()
        return float(json.loads(raw).get("impactScore", 5.0))
    except Exception as e:
        print(f"Erreur impact : {e}")
        return 5.0

# ─── Génération d'embedding ───────────────────────────────────────────────────
def generer_embedding(message: str) -> List[float]:
    """
    Vectorise l'alerte pour le clustering des incidents similaires.
    Groq ne supporte pas les embeddings — on utilise une alternative légère.
    """
    try:
        # Tentative avec le client actuel (marche si OpenAI)
        response = ai_client.embeddings.create(
            model="text-embedding-3-small",
            input=message,
        )
        return response.data[0].embedding
    except Exception:
        # Fallback : embedding simple basé sur les mots clés télécom
        # Suffisant pour la démo — vecteur de 10 dimensions
        keywords = ["gsm", "adsl", "cpu", "down", "timeout", "error", "kafka", "db", "network", "auth"]
        msg_lower = message.lower()
        return [1.0 if kw in msg_lower else 0.0 for kw in keywords]

# ─── Logique de Regroupement (Similarity Grouping) ───────────────────────────
def trouver_incident_similaire(message: str, current_embedding: List[float]) -> str:
    """
    Compare la nouvelle alerte avec les alertes récentes.
    Si similarité > 0.85, retourne l'ID de l'incident existant.
    """
    global RECENT_ALERTS_BUFFER

    try:
        # Calcul de similarité cosinus sans numpy pour plus de compatibilité
        def cosine_similarity(v1, v2):
            sumxx, sumxy, sumyy = 0, 0, 0
            for i in range(len(v1)):
                x = v1[i]; y = v2[i]
                sumxx += x*x
                sumyy += y*y
                sumxy += x*y
            if sumxx == 0 or sumyy == 0: return 0
            return sumxy / math.sqrt(sumxx * sumyy)

        for old_alert in RECENT_ALERTS_BUFFER:
            sim = cosine_similarity(current_embedding, old_alert["embedding"])
            if sim > 0.85:
                return old_alert["incidentId"]
    except Exception as e:
        print(f"Erreur calcul similarité : {e}")
        # Fallback si erreur : simple comparaison de mots clés
        for old_alert in RECENT_ALERTS_BUFFER:
            if old_alert.get("service") == message.split(":")[0]:
                return old_alert["incidentId"]

    return f"INC-{os.urandom(3).hex().upper()}"

# ─── Pipeline d'enrichissement complet ───────────────────────────────────────
def enrichir_alerte(alert: dict) -> EnrichedAlert:
    """
    Pipeline :
      1. Classification (category + severity)
      2. Impact score métier
      3. Embedding pour clustering
      4. Regroupement par similarité
    """
    message = alert.get("message", "")
    service = alert.get("service", "unknown")

    print(f"📥 Alerte reçue : [{service}] {message}")

    classification = classifier_alerte(message)
    impact         = evaluer_impact(message)
    embedding      = generer_embedding(message)

    # Regroupement intelligent
    incident_id = trouver_incident_similaire(message, embedding)

    # On ajoute à la mémoire
    RECENT_ALERTS_BUFFER.append({
        "incidentId": incident_id,
        "embedding": embedding,
        "service": service
    })
    if len(RECENT_ALERTS_BUFFER) > 50: RECENT_ALERTS_BUFFER.pop(0)

    print(f"   ✓ {classification.get('category')} | {classification.get('severity')} | impact={impact:.1f} | INC={incident_id}")

    return EnrichedAlert(
        message=message,
        service=service,
        category=classification.get("category", "Unknown"),
        severity=classification.get("severity", "MEDIUM"),
        impactScore=impact,
        incidentId=incident_id,
        timestamp=datetime.now().isoformat(),
    )

# ─── Kafka Consumer (thread arrière-plan) ─────────────────────────────────────
def demarrer_consumer_kafka():
    print(f"📡 Connexion Kafka sur {KAFKA_BOOTSTRAP}...")
    try:
        consumer = KafkaConsumer(
            TOPIC_ALERTS,
            bootstrap_servers=KAFKA_BOOTSTRAP,
            group_id="alert-group",
            auto_offset_reset="earliest",
            value_deserializer=lambda m: json.loads(m.decode("utf-8")),
            retry_backoff_ms=5000,
        )
        producer = get_kafka_producer()
        print(f"✅ Kafka consumer actif — écoute '{TOPIC_ALERTS}'")

        for msg in consumer:
            try:
                enriched = enrichir_alerte(msg.value)
                if producer:
                    producer.send(TOPIC_ENRICHED, enriched.dict())
                    producer.flush()
                    print(f"📤 Publié dans '{TOPIC_ENRICHED}'")
            except Exception as e:
                print(f"❌ Erreur enrichissement : {e}")

    except Exception as e:
        print(f"⚠️  Kafka non disponible — consumer désactivé ({e})")

# ─── Collecte du contexte système ─────────────────────────────────────────────
async def fetch_system_context(marche: Optional[str] = None):
    context = ""
    raw = {"services": [], "commandes": [], "alertes": []}

    async with httpx.AsyncClient() as http:

        # 1. Supervision
        try:
            res = await http.get(f"{SUPERVISION_URL}/api/supervision/status", timeout=2.0)
            if res.status_code == 200:
                raw["services"] = res.json()
                context += "\n--- STATUT DES SERVICES ---\n"
                for s in raw["services"]:
                    context += (
                        f"Service: {s.get('serviceName', s.get('instanceName','?'))} | "
                        f"Status: {s.get('status','?')} | "
                        f"CPU: {s.get('cpuUsage','?')}% | "
                        f"RAM: {s.get('memoryUsage', s.get('ramUsage','?'))}MB\n"
                    )
        except Exception:
            context += "\nservice-supervision inaccessible\n"

        # 2. Commandes
        try:
            url = f"{COMMANDES_URL}/api/commandes/snapshot"
            if marche:
                url += f"?marche={marche}"
            res = await http.get(url, timeout=2.0)
            if res.status_code == 200:
                raw["commandes"] = res.json()
                context += "\n--- TAUX D'ÉCHEC DES COMMANDES ---\n"
                for c in raw["commandes"]:
                    context += (
                        f"Marché: {c.get('marche','?')} | "
                        f"Action: {c.get('action','?')} | "
                        f"Échecs: {c.get('tauxEchecPourcent','?')}% "
                        f"({c.get('echecs','?')}/{c.get('total','?')})\n"
                    )
        except Exception:
            context += "\nservice-commandes inaccessible\n"

        # 3. Alertes ✅ CORRIGÉ : section restaurée
        try:
            res = await http.get(f"{ALERTES_URL}/api/alertes/actives", timeout=2.0)
            if res.status_code == 200:
                raw["alertes"] = res.json()
                context += "\n--- ALERTES ACTIVES ---\n"
                if not raw["alertes"]:
                    context += "Aucune alerte active.\n"
                for a in raw["alertes"]:
                    context += (
                        f"Alerte: {a.get('message','?')} | "
                        f"Sévérité: {a.get('severite','?')} | "
                        f"Date: {a.get('dateCreation','?')}\n"
                    )
        except Exception:
            context += "\nservice-alertes inaccessible\n"

    return context, raw

# ─── Moteur RCA (4 règles complètes) ──────────────────────────────────────────
def analyser_rca(raw: dict) -> List[RcaResult]:
    resultats = []
    services  = raw.get("services", [])
    commandes = raw.get("commandes", [])

    services_down = [s for s in services if s.get("status", "").upper() == "DOWN"]
    marches_en_echec = [
        c.get("marche", "?")
        for c in commandes
        if float(c.get("tauxEchecPourcent", 0)) >= SEUIL_ECHEC
    ]

    # R1 – services DOWN
    if services_down:
        noms = [s.get("serviceName", s.get("instanceName", "?")) for s in services_down]
        resultats.append(RcaResult(
            niveau="CRITIQUE",
            causePrincipale=f"Service(s) DOWN : {', '.join(noms)}",
            explication=(
                f"Le(s) service(s) {', '.join(noms)} sont inaccessibles. "
                f"Cela explique les échecs sur : "
                f"{', '.join(marches_en_echec) if marches_en_echec else 'aucun marché impacté'}. "
                f"Action : vérifier les logs et redémarrer les instances."
            ),
            servicesImpactes=noms,
            marchesImpactes=marches_en_echec,
        ))

    # R2 – CPU saturé
    for s in services:
        cpu = float(s.get("cpuUsage", 0))
        if cpu >= SEUIL_CPU:
            nom = s.get("serviceName", s.get("instanceName", "?"))
            resultats.append(RcaResult(
                niveau="AVERTISSEMENT",
                causePrincipale=f"CPU saturé sur {nom} ({cpu:.1f}%)",
                explication=(
                    f"Le service {nom} consomme {cpu:.1f}% du CPU. "
                    f"Risque de timeouts et ralentissements sur les commandes liées."
                ),
                servicesImpactes=[nom],
                marchesImpactes=marches_en_echec,
            ))

    # R3 – incident réseau (3+ services DOWN simultanément)
    if len(services_down) >= 3:
        noms = [s.get("serviceName", s.get("instanceName", "?")) for s in services_down]
        resultats.append(RcaResult(
            niveau="CRITIQUE",
            causePrincipale=f"Incident réseau probable ({len(services_down)} services DOWN)",
            explication=(
                f"Plusieurs services tombés simultanément : {', '.join(noms)}. "
                f"Cause probable : panne réseau ou infrastructure. "
                f"Vérifier le cluster et les switches réseau."
            ),
            servicesImpactes=noms,
            marchesImpactes=["GSM", "ADSL"],
        ))

    # R4 – taux d'échec élevé mais services UP
    if marches_en_echec and not services_down:
        for c in commandes:
            taux = float(c.get("tauxEchecPourcent", 0))
            if taux >= SEUIL_ECHEC:
                resultats.append(RcaResult(
                    niveau="AVERTISSEMENT",
                    causePrincipale=(
                        f"Taux d'échec élevé sur {c.get('marche','?')}/{c.get('action','?')} "
                        f"({taux:.1f}%) — services UP"
                    ),
                    explication=(
                        f"Tous les services sont UP mais le marché {c.get('marche','?')} "
                        f"enregistre {taux:.1f}% d'échecs pour {c.get('action','?')}. "
                        f"Cause probable : données incorrectes ou règle métier violée."
                    ),
                    servicesImpactes=[],
                    marchesImpactes=[c.get("marche", "?")],
                ))

    # Aucune anomalie
    if not resultats:
        resultats.append(RcaResult(
            niveau="INFO",
            causePrincipale="Aucune anomalie détectée",
            explication="Tous les services sont UP et les taux d'échec sont normaux.",
            servicesImpactes=[],
            marchesImpactes=[],
        ))

    ordre = {"CRITIQUE": 0, "AVERTISSEMENT": 1, "INFO": 2}
    resultats.sort(key=lambda r: ordre.get(r.niveau, 3))
    return resultats

# ─── Appel IA pour le chat ────────────────────────────────────────────────────
# ✅ CORRIGÉ : définie AVANT ask_ai() pour éviter NameError
def appeler_ia(question: str, context: str, rca: List[RcaResult]) -> str:
    rca_texte = "\n".join(
        f"[{r.niveau}] {r.causePrincipale} → {r.explication}"
        for r in rca
    )
    system_prompt = f"""
Tu es l'ingénieur Expert NOC (Network Operations Center) de niveau 3 pour la plateforme NetPulse.
Ta mission est d'analyser les messages d'erreurs techniques des commandes télécom et de fournir un diagnostic précis (RCA).

Voici tes connaissances de référence sur les erreurs réelles de la plateforme :
1. ERREUR RÉFÉRENTIEL BSCS (ex: CO_ID_PUB invalide, CONTRACT.READ) -> Cause : Le contrat ou l'ID client est introuvable ou mal synchronisé dans le référentiel BSCS. Action : Vérifier l'existence du contrat dans le Billing et synchroniser le CRM.
2. CONFLIT TRANSACTION (ex: Requête en cours, CONTRACT_SERVICES.WRITE) -> Cause : Une autre opération (transaction) est déjà en cours sur ce contrat dans BSCS. Action : Attendre 30s et re-soumettre la commande.
3. DOUBLON D'ÉTAT (ex: Service déjà Actif) -> Cause : Le service est déjà activé sur le réseau ou dans BSCS. Action : Commande redondante, peut être clôturée avec succès.
4. ERREUR CONFIG (ex: Spshdes not found, prmNo not found) -> Cause : Paramétrage ou 'mapping' manquant dans les tables de provisionnement. Action : Injecter les paramètres manquants dans la table 'service_parameters'.
5. ERREUR RÉSEAU / TIMEOUT (ex: SocketTimeoutException, Connect timed out) -> Cause : Latence réseau ou micro-service BSCS surchargé. Action : Vérifier la connectivité réseau et la charge du serveur BSCS.
6. ERREUR LOGIQUE (ex: NullPointerException) -> Cause : Bug dans le code Java (Null value). Action : Alerter l'équipe de développement (Bug report).

État actuel de l'infrastructure :
{context}

Analyse RCA automatique des capteurs :
{rca_texte}

Réponds de manière technique, structurée et concise en français. Utilise un ton professionnel d'expert NOC.
"""
    response = ai_client.chat.completions.create(
        model=AI_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": question},
        ],
        temperature=0.3,
    )
    return response.choices[0].message.content

# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.post("/api/v1/ai/ask", response_model=ChatResponse)
async def ask_ai(request: ChatRequest):
    context, raw = await fetch_system_context(request.marche)
    rca = analyser_rca(raw)

    try:
        answer = appeler_ia(request.query, context, rca)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Service IA indisponible : {str(e)}")

    known_services = ["service-commandes", "service-auth", "service-supervision", "service-alertes"]
    related = [s for s in known_services if s.lower() in answer.lower()]

    return ChatResponse(
        responseId=f"RES-{os.urandom(4).hex().upper()}",
        timestamp=datetime.now().isoformat(),
        answerContent=answer,
        confidenceScore=0.95 if context.strip() else 0.70,  # ✅ dynamique
        isRootCauseAnalysis=(                                # ✅ dynamique
            "cause" in answer.lower() or
            any(r.niveau == "CRITIQUE" for r in rca)
        ),
        relatedServices=related,
    )


@app.get("/api/v1/ai/rca")
async def get_rca():
    _, raw = await fetch_system_context()
    rca = analyser_rca(raw)
    return {"analyse": [r.dict() for r in rca], "timestamp": datetime.now().isoformat()}


@app.post("/api/v1/ai/enrich-alert")
async def enrich_alert(alert: AlertEvent):
    """Enrichit une alerte directement sans passer par Kafka (test via Swagger)."""
    try:
        enriched = enrichir_alerte({"message": alert.message, "service": alert.service})
        producer = get_kafka_producer()
        if producer:
            producer.send(TOPIC_ENRICHED, enriched.dict())
            producer.flush()
        return enriched
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/ai/test-kafka")
async def test_kafka(alert: AlertEvent):
    """Envoie une alerte dans Kafka pour tester le pipeline complet."""
    producer = get_kafka_producer()
    if not producer:
        raise HTTPException(status_code=503, detail="Kafka non disponible")
    producer.send(TOPIC_ALERTS, {"message": alert.message, "service": alert.service})
    producer.flush()
    return {"status": "envoyé", "topic": TOPIC_ALERTS, "message": alert.message}


@app.get("/")
def home():
    return {
        "status": "Service IA NetPulse actif",
        "provider": os.getenv("OPENAI_BASE_URL", "openai"),
        "model": AI_MODEL,
        "kafka": KAFKA_BOOTSTRAP,
        "topics": {"input": TOPIC_ALERTS, "output": TOPIC_ENRICHED},
    }


@app.on_event("startup")
async def startup_event():
    thread = threading.Thread(target=demarrer_consumer_kafka, daemon=True)
    thread.start()
    print(f"🚀 service-ia démarré — modèle : {AI_MODEL}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8086)