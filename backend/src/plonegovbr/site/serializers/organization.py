"""Serializer for Organization, with the profiles affiliated with it.

A profile relates to an organization through the ``affiliations`` field of
the ``plonegovbr.site.affiliations`` behavior. The relation points *at* the
organization, so it is not readable from the organization itself: it is
looked up in the relation catalog and added to the serialization under
``affiliated_profiles``.

The serializer extends the one from ``collective.casestudy``, which already
adds ``case_studies`` and the provider layout. It is registered for this
site's browser layer, which makes it more specific than the add-on's and
lets it win without an override.
"""

from collective.casestudy.content.organization import IOrganization
from collective.casestudy.serializers.organization import OrganizationJSONSerializer
from collective.casestudy.utils.relations import sources_of
from plone import api
from plone.dexterity.content import DexterityContent
from plone.restapi.interfaces import ISerializeToJson
from plone.restapi.interfaces import ISerializeToJsonSummary
from plone.restapi.serializer.converters import json_compatible
from plonegovbr.site.interfaces import IBrowserLayer
from zope.component import adapter
from zope.component import getMultiAdapter
from zope.interface import implementer


#: Relation a profile holds to the organizations it is affiliated with.
AFFILIATIONS = "affiliations"

#: Key the affiliated profiles are reported under.
AFFILIATED_PROFILES = "affiliated_profiles"


def affiliated_profiles(organization: DexterityContent) -> list[DexterityContent]:
    """Return the profiles affiliated with an organization, sorted by name.

    ``plone.api`` filters by the ``View`` permission of the current user, so
    an anonymous visitor never learns about a deactivated profile. The sort
    key is ``Title()``, the profile's display name: the full name when there
    is one, the login otherwise.

    :param organization: The organization.
    :returns: One profile per ``affiliations`` relation that still resolves
        and the current user may view.
    """
    relations = api.relation.get(target=organization, relationship=AFFILIATIONS)
    profiles = sources_of(relations)
    return sorted(profiles, key=lambda profile: profile.Title().casefold())


@implementer(ISerializeToJson)
@adapter(IOrganization, IBrowserLayer)
class SiteOrganizationJSONSerializer(OrganizationJSONSerializer):
    """Organization serialization, plus the profiles affiliated with it."""

    def __call__(
        self,
        version: str | None = None,
        include_items: bool = True,
        include_expansion: bool = True,
    ) -> dict:
        """Serialize the organization.

        :param version: Version to serialize, or ``None`` for the current one.
        :param include_items: Whether to include the folder contents.
        :param include_expansion: Whether to run the registered expanders.
        :returns: The ``collective.casestudy`` representation, plus
            ``affiliated_profiles``: the summary of each affiliated profile.
        """
        result = super().__call__(
            version=version,
            include_items=include_items,
            include_expansion=include_expansion,
        )
        result[AFFILIATED_PROFILES] = json_compatible([
            getMultiAdapter((profile, self.request), ISerializeToJsonSummary)()
            for profile in affiliated_profiles(self.context)
        ])
        return result
