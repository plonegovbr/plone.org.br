"""Tests for the Organization serializer and its affiliated profiles."""

from collections.abc import Generator
from collective.casestudy.serializers.organization import OrganizationJSONSerializer
from pas.plugins.identity.api import profile as profile_api
from plone import api
from plone.dexterity.content import DexterityContent
from plone.restapi.interfaces import ISerializeToJson
from plonegovbr.site.interfaces import IBrowserLayer
from plonegovbr.site.serializers.organization import SiteOrganizationJSONSerializer
from zope.component import getMultiAdapter
from zope.interface import alsoProvides
from zope.interface import noLongerProvides

import pytest


#: Profiles created for the tests, as ``(userid, fullname)``. Created out of
#: alphabetical order, so the tests can tell the serializer sorts them.
PROFILES = (("zuser", "Zélia Souza"), ("auser", "Ana Lima"))


class TestSiteOrganizationSerializer:
    """An Organization lists the profiles affiliated with it."""

    @pytest.fixture(autouse=True)
    def _setup(self, portal) -> Generator[None]:
        """Create an organization, two profiles affiliated with it and one without.

        The request carries this site's browser layer, as every request to
        the site does once the profile is installed. Everything is removed
        after the test.
        """
        self.portal = portal
        self.request = portal.REQUEST
        alsoProvides(self.request, IBrowserLayer)
        created: list[DexterityContent] = []
        try:
            with api.env.adopt_roles(["Manager"]):
                self.organization = api.content.create(
                    container=portal, type="Organization", id="org", title="Org"
                )
                created.append(self.organization)
                self.profiles: dict[str, DexterityContent] = {}
                for userid, fullname in PROFILES:
                    profile = profile_api.get_or_create(userid, userid)
                    profile.fullname = fullname
                    profile.reindexObject()
                    created.append(profile)
                    self.profiles[userid] = profile
                    api.relation.create(
                        source=profile,
                        target=self.organization,
                        relationship="affiliations",
                    )
                unrelated = profile_api.get_or_create("nuser", "nuser")
                created.append(unrelated)
            yield
        finally:
            noLongerProvides(self.request, IBrowserLayer)
            with api.env.adopt_roles(["Manager"]):
                api.content.delete(objects=created)

    def _serialize(self, roles: list[str]) -> dict:
        """Serialize the organization as a user holding ``roles``.

        :param roles: Roles to serialize with.
        :returns: The serialization.
        """
        with api.env.adopt_roles(roles):
            return getMultiAdapter(
                (self.organization, self.request), ISerializeToJson
            )()

    def _names(self, data: dict) -> list[str]:
        """Return the titles in ``affiliated_profiles``, in order.

        :param data: An organization's serialization.
        :returns: The title of each affiliated profile.
        """
        return [profile["title"] for profile in data["affiliated_profiles"]]

    def test_adapter_for_site_layer(self):
        """Test the site's serializer wins on a request with the site's layer."""
        serializer = getMultiAdapter(
            (self.organization, self.request), ISerializeToJson
        )
        assert isinstance(serializer, SiteOrganizationJSONSerializer)

    def test_adapter_without_site_layer(self):
        """Test a request without the layer still gets the add-on's serializer."""
        noLongerProvides(self.request, IBrowserLayer)
        serializer = getMultiAdapter(
            (self.organization, self.request), ISerializeToJson
        )
        assert type(serializer) is OrganizationJSONSerializer

    def test_lists_affiliated_profiles_by_name(self):
        """Test the affiliated profiles are listed, sorted by name, and no other."""
        data = self._serialize(["Manager"])
        assert self._names(data) == ["Ana Lima", "Zélia Souza"]

    def test_profile_summary(self):
        """Test each profile is a summary pointing at the profile."""
        data = self._serialize(["Manager"])
        first = data["affiliated_profiles"][0]
        assert first["@id"] == self.profiles["auser"].absolute_url()
        assert first["@type"] == "UserProfile"

    def test_keeps_case_studies(self):
        """Test the add-on's ``case_studies`` is still in the serialization."""
        data = self._serialize(["Manager"])
        assert data["case_studies"] == {"provided": [], "received": []}

    def test_anonymous_does_not_see_deactivated_profile(self):
        """Test Anonymous gets only the profiles it may view.

        The organization is published first: ``plone.api`` checks ``View`` on
        both ends of a relation, and Anonymous only ever opens a published
        organization.
        """
        with api.env.adopt_roles(["Manager"]):
            api.content.transition(obj=self.organization, to_state="published")
            api.content.transition(obj=self.profiles["zuser"], transition="deactivate")
        data = self._serialize(["Anonymous"])
        assert self._names(data) == ["Ana Lima"]

    def test_no_affiliations(self):
        """Test an organization nobody is affiliated with gets an empty list."""
        for profile in self.profiles.values():
            with api.env.adopt_roles(["Manager"]):
                api.relation.delete(
                    source=profile,
                    target=self.organization,
                    relationship="affiliations",
                )
        data = self._serialize(["Manager"])
        assert data["affiliated_profiles"] == []
