"""Atualização para 20261130001: traduz os vocabulários do collective.casestudy."""

from . import PROFILE
from plone import api
from Products.GenericSetup.tool import SetupTool

import pytest


SOURCE = "20261120001"
DESTINATION = "20261130001"

#: Perfil cujo registry os passos 2500 e 2600 reimportam.
CASESTUDY_PROFILE = "profile-collective.casestudy:default"

#: Um termo de cada registro traduzido, com o título em inglês do
#: collective.casestudy e o título em português deste perfil. ``versions`` fica
#: de fora: os títulos ("Plone 6.2") são iguais nos dois perfis.
TERMS = (
    ("industries", "edu", "University & Education", "Universidade & Educação"),
    ("industries", "gov", "Government & Public Sector", "Governo & Setor Público"),
    ("usages", "kb", "Knowledge Base", "Base de Conhecimento"),
    ("services", "dev", "Development / Integration", "Desenvolvimento / Integração"),
    ("organization_sizes", "me", "Just me", "Apenas eu"),
)

#: Registro fora do collective.casestudy, alterado no site depois da instalação.
SITE_TITLE = "plone.site_title"


def _titles(name: str) -> dict[str, str]:
    """Retorna os títulos de um registro ``casestudy.*``, por token.

    :param name: Nome do registro, sem o prefixo ``casestudy.``.
    :returns: O título de cada termo, indexado pelo token.
    """
    record = api.portal.get_registry_record(f"casestudy.{name}")
    return {term["token"]: term["title"] for term in record}


class TestUpgrade:
    """O passo de ``20261120001`` para ``20261130001``."""

    @pytest.fixture(autouse=True)
    def _setup(self, setup_tool: SetupTool) -> None:
        """Coloca o site na versão de origem, com os vocabulários em inglês.

        Reimporta o registry do collective.casestudy, como fazem os passos
        2500 e 2600 dele, e altera o título do site, como um site no ar.
        """
        self.setup_tool = setup_tool
        setup_tool.setLastVersionForProfile(PROFILE, SOURCE)
        setup_tool.runImportStepFromProfile(
            CASESTUDY_PROFILE, "plone.app.registry", run_dependencies=False
        )
        api.portal.set_registry_record(SITE_TITLE, "Título alterado no site")

    def _steps(self) -> list[dict]:
        """Retorna os passos de atualização disponíveis a partir da versão de origem.

        ``listUpgrades`` devolve os passos de um grupo ``upgradeSteps`` como uma
        lista, e um ``upgradeStep`` isolado como uma única informação.
        """
        steps: list[dict] = []
        for entry in self.setup_tool.listUpgrades(PROFILE):
            steps.extend(entry if isinstance(entry, list) else [entry])
        return steps

    def _run(self) -> None:
        """Executa todos os passos disponíveis a partir da versão de origem."""
        for step in self._steps():
            step["step"].doStep(self.setup_tool)

    def test_available(self):
        """O site na versão de origem recebe exatamente este passo."""
        steps = self._steps()

        assert [(s["ssource"], s["sdest"]) for s in steps] == [(SOURCE, DESTINATION)]

    @pytest.mark.parametrize("name,token,english,portuguese", TERMS)
    def test_translates_record(
        self, name: str, token: str, english: str, portuguese: str
    ):
        """Executá-lo troca o título em inglês pelo deste perfil."""
        assert _titles(name)[token] == english

        self._run()

        assert _titles(name)[token] == portuguese

    def test_drops_oil_gas(self):
        """Executá-lo deixa as indústrias como neste perfil, sem ``oil-gas``."""
        assert "oil-gas" in _titles("industries")

        self._run()

        assert "oil-gas" not in _titles("industries")

    def test_keeps_other_records(self):
        """Executá-lo não reimporta os outros registros do perfil."""
        self._run()

        assert api.portal.get_registry_record(SITE_TITLE) == "Título alterado no site"
