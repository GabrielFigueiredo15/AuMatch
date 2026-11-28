# Cada critério recebe (perfil, pet) e devolve {"pontos": ..., "motivo": ...}
# Cada um vale no máximo 25 pontos -> 4 critérios = 100%

NIVEIS = ["baixa", "media", "alta"]


# Critério 1: Moradia x Porte
def criterio_moradia(perfil, pet):
    if perfil["moradia"] == "casa":
        return {"pontos": 25, "motivo": "Casa comporta qualquer porte"}
    if pet["porte"] == "pequeno":
        return {"pontos": 25, "motivo": "Ótimo para apartamento"}
    if pet["porte"] == "medio":
        return {"pontos": 15, "motivo": "Porte médio: dá para apartamento"}
    return {"pontos": 0, "motivo": "Porte grande não é ideal para apartamento"}


# Critério 2: Horas livres x Energia
def energia_ideal(horas_livres):
    if horas_livres < 2:
        return "baixa"
    if horas_livres <= 4:
        return "media"
    return "alta"


def criterio_energia(perfil, pet):
    ideal = energia_ideal(perfil["horasLivres"])
    distancia = abs(NIVEIS.index(ideal) - NIVEIS.index(pet["energia"]))
    if distancia == 0:
        return {"pontos": 25, "motivo": "Energia ideal para sua rotina"}
    if distancia == 1:
        return {"pontos": 10, "motivo": "Energia um pouco diferente da sua rotina"}
    return {"pontos": 0, "motivo": "Energia incompatível com seu tempo livre"}


# Critério 3: Crianças
def criterio_criancas(perfil, pet):
    if not perfil["temCriancas"]:
        return {"pontos": 25, "motivo": "Sem crianças em casa"}
    if pet["bomComCriancas"]:
        return {"pontos": 25, "motivo": "Se dá bem com crianças"}
    return {"pontos": 0, "motivo": "Não é indicado para casa com crianças"}


# Critério 4: Espécie preferida
def criterio_especie(perfil, pet):
    preferida = perfil["especiePreferida"]
    if preferida == "tanto-faz":
        return {"pontos": 25, "motivo": "Aberto a qualquer espécie"}
    if preferida == pet["especie"]:
        return {"pontos": 25, "motivo": f"É um {pet['especie']}, como você prefere"}
    return {"pontos": 0, "motivo": f"Você prefere {preferida}"}


# A lista de estratégias: para criar um critério novo, basta adicionar aqui
CRITERIOS = [criterio_moradia, criterio_energia, criterio_criancas, criterio_especie]