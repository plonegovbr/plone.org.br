from plone.app.testing import applyProfile
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.testing.zope import WSGI_SERVER_FIXTURE
from plonegovbr.site.testing import FIXTURE as PLONEGOVBR_SITE_FIXTURE


class Layer(PloneSandboxLayer):
    """Um site com o plonegovbr.site e o projeto backend instalados."""

    defaultBases = (PLONEGOVBR_SITE_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        import project

        self.loadZCML(package=project)

    def setUpPloneSite(self, portal):
        applyProfile(portal, "project:default")


FIXTURE = Layer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="ProjectLayer:IntegrationTesting",
)


FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="ProjectLayer:FunctionalTesting",
)
