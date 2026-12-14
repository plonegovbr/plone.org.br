from OFS.Application import AppInitializer
from plone.app.contenttypes.testing import PLONE_APP_CONTENTTYPES_FIXTURE
from plone.app.robotframework.testing import REMOTE_LIBRARY_BUNDLE_FIXTURE
from plone.app.testing import applyProfile
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.testing.zope import WSGI_SERVER_FIXTURE

import collective.multiworkflow
import plonegovbr.site


class Layer(PloneSandboxLayer):
    defaultBases = (PLONE_APP_CONTENTTYPES_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        # Load any other ZCML that is required for your tests.
        # The z3c.autoinclude feature is disabled in the Plone fixture base
        # layer.
        import plone.restapi

        self.loadZCML(package=plone.restapi)
        # collective.casestudy uses the plone:additionalworkflows directive,
        # declared in collective.multiworkflow's meta.zcml. A directive must be
        # defined before the file using it is parsed; a running site loads every
        # meta.zcml up front, a sandbox layer only what it is told to.
        self.loadZCML(name="meta.zcml", package=collective.multiworkflow)
        self.loadZCML(package=collective.multiworkflow)
        self.loadZCML(package=plonegovbr.site)

    def setUpPloneSite(self, portal):
        applyProfile(portal, "plonegovbr.site:default")


FIXTURE = Layer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="Plonegovbr.SiteLayer:IntegrationTesting",
)


FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="Plonegovbr.SiteLayer:FunctionalTesting",
)


class AcceptanceLayer(PloneSandboxLayer):
    """Site used by the frontend acceptance tests.

    The frontend runs in seamless mode, as in production: its server proxies
    ``++api++`` to this site through ``VirtualHostBase`` URLs, so the test Zope
    needs a virtual host monster, which a real Zope root has.
    """

    defaultBases = (FIXTURE,)

    def setUpZope(self, app, configurationContext):
        """Install virtual hosting, as the frontend reaches Plone through it.

        :param app: The Zope application.
        :param configurationContext: The ZCML configuration context.
        """
        AppInitializer(app).install_virtual_hosting()


ACCEPTANCE_FIXTURE = AcceptanceLayer()


ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(
        ACCEPTANCE_FIXTURE,
        REMOTE_LIBRARY_BUNDLE_FIXTURE,
        WSGI_SERVER_FIXTURE,
    ),
    name="Plonegovbr.SiteLayer:AcceptanceTesting",
)
