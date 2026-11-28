from typing import Literal

from pydantic import BaseModel, Field


# O que o adotante informa no formulário "Encontre seu pet ideal"
class Perfil(BaseModel):
    moradia: Literal["casa", "apartamento"]
    horasLivres: float = Field(ge=0, le=24)
    temCriancas: bool
    especiePreferida: str = "tanto-faz"


# Os dados de cada pet que o pets-service envia
class Pet(BaseModel):
    id: int
    nome: str
    especie: str
    porte: Literal["pequeno", "medio", "grande"]
    energia: Literal["baixa", "media", "alta"]
    bomComCriancas: bool


# O pedido completo que chega em POST /match
class PedidoMatch(BaseModel):
    perfil: Perfil
    pets: list[Pet]


# O que a API devolve para cada pet
class ResultadoMatch(BaseModel):
    petId: int
    nome: str
    score: int
    motivos: list[str]