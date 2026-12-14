from project.testing import FUNCTIONAL_TESTING
from project.testing import INTEGRATION_TESTING
from pytest_plone import fixtures_factory

import os


# The default profile of plonegovbr.site enables id.plone.org when this
# variable holds a secret. Drop it before any layer is set up so the suite
# never sees, enables or prints a real secret.
os.environ.pop("ID_PLONE_ORG_CLIENT_SECRET", None)

pytest_plugins = ["pytest_plone"]


globals().update(
    fixtures_factory((
        (FUNCTIONAL_TESTING, "functional"),
        (INTEGRATION_TESTING, "integration"),
    ))
)
