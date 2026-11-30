"""Atualização para 20261130001: traduz os vocabulários do collective.casestudy."""

from pathlib import Path
from plone.app.registry.exportimport.handler import RegistryImporter
from plone.registry.interfaces import IRegistry
from plonegovbr.site import logger
from plonegovbr.site import PACKAGE_NAME
from Products.GenericSetup.context import DirectoryImportContext
from Products.GenericSetup.tool import SetupTool
from zope.component import getUtility


#: Perfil que traz os vocabulários traduzidos.
PROFILE = f"{PACKAGE_NAME}:default"

#: Arquivo do perfil com os registros do collective.casestudy, relativo à
#: pasta do perfil.
SETTINGS_FILE = "registry/collective.casestudy.interfaces.ICaseStudySettings.xml"


def import_casestudy_settings(setup_tool: SetupTool) -> None:
    """Reimporta só os registros ``casestudy.*`` do perfil ``default``.

    Os passos 2500 e 2600 do ``collective.casestudy:default`` reimportam o
    registry do próprio pacote, e com ele os vocabulários com os títulos em
    inglês. Este passo aplica de novo o arquivo deste perfil, e só ele: o
    passo ``plone.app.registry`` inteiro também reimportaria as configurações
    de e-mail, navegação, site e autenticação, desfazendo o que foi alterado
    no site desde a instalação.

    :param setup_tool: A ferramenta ``portal_setup``.
    """
    profile_path = setup_tool.getProfileInfo(PROFILE)["path"]
    body = (Path(profile_path) / SETTINGS_FILE).read_bytes()
    context = DirectoryImportContext(setup_tool, profile_path, should_purge=False)
    RegistryImporter(getUtility(IRegistry), context).importDocument(body)
    logger.info("Imported %s from %s", SETTINGS_FILE, PROFILE)
