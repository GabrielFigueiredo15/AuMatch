from fastapi import FastAPI

from match_service import calcular
from schemas import PedidoMatch, ResultadoMatch

app = FastAPI(
    title="AuMatch - match-service",
    description="Microserviço que calcula a compatibilidade entre adotante e pets",
)


# "Estou vivo?" (healthcheck)
@app.get("/health")
def health():
    return {"status": "ok", "servico": "match-service"}


# Recebe o perfil + a lista de pets e devolve o ranking de compatibilidade
@app.post("/match", response_model=list[ResultadoMatch])
def match(pedido: PedidoMatch):
    perfil = pedido.perfil.model_dump()
    pets = [pet.model_dump() for pet in pedido.pets]
    return calcular(perfil, pets)