# ITF Service Platform

An enterprise-grade Service Request and Workflow Automation platform designed to digitize, streamline, and interconnect internal operations within the Industrial Training Fund (ITF).

The platform begins with ICT service request automation (helpdesk) and is architected to evolve into a unified enterprise workflow system covering HR, Finance, Procurement, and other operational units.

## Key Features

- Centralized Service Request System (beyond traditional helpdesk)
- Automated Routing Engine (category-based, division-aware)
- SLA Tracking (response and resolution time monitoring)
- Role-Based Access Control (RBAC)
- Full Audit Trail (activity logging for compliance)
- Scalable Multi-Department Architecture
- API-first design for integration with existing systems (e.g., SIWES)
- Extensible automation layer (n8n-ready)

## Architecture Philosophy

This system is designed as a **Unified Service Request Platform**, not just a ticketing tool.

It serves as the foundation for:

- Enterprise workflow orchestration
- Cross-department automation
- Real-time operational visibility
- Data-driven decision-making

## Tech Stack

- Next.js (App Router)
- TypeScript
- Prisma ORM (v7)
- PostgreSQL
- Zod (validation)
- Modular service architecture

## Vision

To evolve into a fully integrated digital operations backbone for ITF, enabling seamless collaboration, automation, and intelligence across all departments.

# ITF Service Engine

A modular, API-first service request and workflow engine designed for enterprise environments.

## Core Capabilities

- Dynamic request routing (rule-based, division-aware)
- Strict workflow state machine (status transition enforcement)
- SLA computation and breach tracking
- Immutable activity logging (audit-ready)
- Multi-tenant-ready architecture (department/division abstraction)
- Extensible event-driven design (webhook/n8n integration)

## Design Principles

- Separation of concerns (services, workflows, APIs)
- Strong typing via enums (Prisma)
- Config-driven organization structure (no hardcoding)
- Scalable for multi-department workflows
