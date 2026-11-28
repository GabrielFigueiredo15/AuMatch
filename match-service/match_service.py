from criterios import CRITERIOS


# Avalia UM pet: roda todos os critérios, soma os pontos e junta os motivos
def avaliar_pet(perfil, pet):
    resultados = [criterio(perfil, pet) for criterio in CRITERIOS]
    return {
        "petId": pet["id"],
        "nome": pet["nome"],
        "score": sum(r["pontos"] for r in resultados),
        "motivos": [r["motivo"] for r in resultados],
    }


# Avalia TODOS os pets e devolve do mais compatível para o menos compatível
def calcular(perfil, pets):
    avaliacoes = [avaliar_pet(perfil, pet) for pet in pets]
    return sorted(avaliacoes, key=lambda a: a["score"], reverse=True)