"""Projeto backend do site da comunidade brasileira de Plone."""

from zope.i18nmessageid import MessageFactory

import logging


__version__ = "1.0.0"

PACKAGE_NAME = "project"

_ = MessageFactory(PACKAGE_NAME)

logger = logging.getLogger(PACKAGE_NAME)
