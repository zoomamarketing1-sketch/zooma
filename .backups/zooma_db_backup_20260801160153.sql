--
-- PostgreSQL database dump
--

\restrict vdFLWxpK6bwoPqh72tk7pU6GCKYeXsPNZdfDlZgagsIEC1wL5PPietyChLv0dPj

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: TenantKind; Type: TYPE; Schema: public; Owner: zooma
--

CREATE TYPE public."TenantKind" AS ENUM (
    'INTERNAL',
    'CLIENT'
);


ALTER TYPE public."TenantKind" OWNER TO zooma;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ActivityEvent; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ActivityEvent" (
    id text NOT NULL,
    type text NOT NULL,
    metadata jsonb,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ActivityEvent" OWNER TO zooma;

--
-- Name: ApprovalDecision; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ApprovalDecision" (
    id text NOT NULL,
    "requestId" text NOT NULL,
    "deciderId" text NOT NULL,
    decision text NOT NULL,
    comments text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ApprovalDecision" OWNER TO zooma;

--
-- Name: ApprovalRequest; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ApprovalRequest" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    "contentItemId" text,
    status text DEFAULT 'PENDING'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ApprovalRequest" OWNER TO zooma;

--
-- Name: AuditEvent; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."AuditEvent" (
    id text NOT NULL,
    "eventType" text NOT NULL,
    "actorUserId" text,
    "actorRoleCtx" text,
    "tenantId" text,
    "resourceType" text NOT NULL,
    "resourceId" text NOT NULL,
    "requestId" text,
    metadata jsonb,
    success boolean DEFAULT true NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."AuditEvent" OWNER TO zooma;

--
-- Name: ClientProfile; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ClientProfile" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    "companyName" text,
    industry text,
    "taxId" text,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ClientProfile" OWNER TO zooma;

--
-- Name: Commission; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Commission" (
    id text NOT NULL,
    "agentId" text NOT NULL,
    amount numeric(10,2) NOT NULL,
    currency text DEFAULT 'SAR'::text NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Commission" OWNER TO zooma;

--
-- Name: Contact; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Contact" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    name text NOT NULL,
    email text,
    phone text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Contact" OWNER TO zooma;

--
-- Name: ContentItem; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ContentItem" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    title text NOT NULL,
    status text DEFAULT 'IDEA'::text NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ContentItem" OWNER TO zooma;

--
-- Name: ContentRevision; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ContentRevision" (
    id text NOT NULL,
    "contentItemId" text NOT NULL,
    body text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ContentRevision" OWNER TO zooma;

--
-- Name: FileAsset; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."FileAsset" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    "storageKey" text NOT NULL,
    filename text NOT NULL,
    "mimeType" text NOT NULL,
    "sizeBytes" integer NOT NULL,
    status text DEFAULT 'UPLOADED'::text NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."FileAsset" OWNER TO zooma;

--
-- Name: FollowUp; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."FollowUp" (
    id text NOT NULL,
    "leadId" text NOT NULL,
    notes text,
    "scheduledAt" timestamp(3) without time zone,
    "completedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."FollowUp" OWNER TO zooma;

--
-- Name: Invoice; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Invoice" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    number text NOT NULL,
    total numeric(10,2) NOT NULL,
    currency text DEFAULT 'SAR'::text NOT NULL,
    status text DEFAULT 'DRAFT'::text NOT NULL,
    "dueDate" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Invoice" OWNER TO zooma;

--
-- Name: InvoiceItem; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."InvoiceItem" (
    id text NOT NULL,
    "invoiceId" text NOT NULL,
    description text NOT NULL,
    amount numeric(10,2) NOT NULL
);


ALTER TABLE public."InvoiceItem" OWNER TO zooma;

--
-- Name: Lead; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Lead" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    "firstName" text NOT NULL,
    "lastName" text,
    email text,
    phone text,
    status text DEFAULT 'NEW'::text NOT NULL,
    source text,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "companyName" text,
    notes text
);


ALTER TABLE public."Lead" OWNER TO zooma;

--
-- Name: LeadAssignment; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."LeadAssignment" (
    id text NOT NULL,
    "leadId" text NOT NULL,
    "assigneeId" text NOT NULL,
    "assignedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."LeadAssignment" OWNER TO zooma;

--
-- Name: MagicLinkToken; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."MagicLinkToken" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "consumedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."MagicLinkToken" OWNER TO zooma;

--
-- Name: Membership; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Membership" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "tenantId" text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Membership" OWNER TO zooma;

--
-- Name: MembershipRole; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."MembershipRole" (
    "membershipId" text NOT NULL,
    "roleId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."MembershipRole" OWNER TO zooma;

--
-- Name: MfaCredential; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."MfaCredential" (
    id text NOT NULL,
    "userId" text NOT NULL,
    type text NOT NULL,
    secret text,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."MfaCredential" OWNER TO zooma;

--
-- Name: Notification; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Notification" (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text NOT NULL,
    body text,
    "readAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Notification" OWNER TO zooma;

--
-- Name: OnboardingSubmission; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."OnboardingSubmission" (
    id text NOT NULL,
    data jsonb NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."OnboardingSubmission" OWNER TO zooma;

--
-- Name: Opportunity; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Opportunity" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    title text NOT NULL,
    value numeric(10,2) NOT NULL,
    currency text DEFAULT 'SAR'::text NOT NULL,
    stage text DEFAULT 'OPEN'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Opportunity" OWNER TO zooma;

--
-- Name: PaymentRecord; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."PaymentRecord" (
    id text NOT NULL,
    "invoiceId" text NOT NULL,
    amount numeric(10,2) NOT NULL,
    currency text DEFAULT 'SAR'::text NOT NULL,
    "providerEventId" text,
    status text DEFAULT 'COMPLETED'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."PaymentRecord" OWNER TO zooma;

--
-- Name: Permission; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Permission" (
    id text NOT NULL,
    action text NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Permission" OWNER TO zooma;

--
-- Name: Plan; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Plan" (
    id text NOT NULL,
    name text NOT NULL,
    price numeric(10,2) NOT NULL,
    currency text DEFAULT 'SAR'::text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Plan" OWNER TO zooma;

--
-- Name: Project; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Project" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    name text NOT NULL,
    description text,
    status text DEFAULT 'ONBOARDING'::text NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Project" OWNER TO zooma;

--
-- Name: ProjectMember; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ProjectMember" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    "userId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ProjectMember" OWNER TO zooma;

--
-- Name: Quote; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Quote" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    "opportunityId" text,
    total numeric(10,2) NOT NULL,
    currency text DEFAULT 'SAR'::text NOT NULL,
    status text DEFAULT 'DRAFT'::text NOT NULL,
    "expiresAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Quote" OWNER TO zooma;

--
-- Name: QuoteItem; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."QuoteItem" (
    id text NOT NULL,
    "quoteId" text NOT NULL,
    description text NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    "unitPrice" numeric(10,2) NOT NULL
);


ALTER TABLE public."QuoteItem" OWNER TO zooma;

--
-- Name: RecoveryCode; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."RecoveryCode" (
    id text NOT NULL,
    "userId" text NOT NULL,
    hash text NOT NULL,
    "usedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."RecoveryCode" OWNER TO zooma;

--
-- Name: Role; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Role" (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Role" OWNER TO zooma;

--
-- Name: RolePermission; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."RolePermission" (
    "roleId" text NOT NULL,
    "permissionId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."RolePermission" OWNER TO zooma;

--
-- Name: ServiceRequest; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."ServiceRequest" (
    id text NOT NULL,
    description text NOT NULL,
    status text DEFAULT 'NEW'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    category text DEFAULT 'OTHER'::text NOT NULL,
    "tenantId" text NOT NULL,
    title text NOT NULL
);


ALTER TABLE public."ServiceRequest" OWNER TO zooma;

--
-- Name: Session; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Session" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "lastUsedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "mfaAssuranceExpiresAt" timestamp(3) without time zone,
    "mfaVerifiedAt" timestamp(3) without time zone
);


ALTER TABLE public."Session" OWNER TO zooma;

--
-- Name: Subscription; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Subscription" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    "planId" text NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    "currentPeriodStart" timestamp(3) without time zone NOT NULL,
    "currentPeriodEnd" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Subscription" OWNER TO zooma;

--
-- Name: SystemSetting; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."SystemSetting" (
    id text NOT NULL,
    key text NOT NULL,
    value text NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."SystemSetting" OWNER TO zooma;

--
-- Name: Task; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Task" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    title text NOT NULL,
    description text,
    status text DEFAULT 'TODO'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Task" OWNER TO zooma;

--
-- Name: Tenant; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Tenant" (
    id text NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    kind public."TenantKind" DEFAULT 'CLIENT'::public."TenantKind" NOT NULL
);


ALTER TABLE public."Tenant" OWNER TO zooma;

--
-- Name: TenantSetting; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."TenantSetting" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    key text NOT NULL,
    value text NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."TenantSetting" OWNER TO zooma;

--
-- Name: Ticket; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Ticket" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    subject text NOT NULL,
    status text DEFAULT 'NEW'::text NOT NULL,
    priority text DEFAULT 'NORMAL'::text NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Ticket" OWNER TO zooma;

--
-- Name: TicketAssignment; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."TicketAssignment" (
    id text NOT NULL,
    "ticketId" text NOT NULL,
    "assigneeId" text NOT NULL,
    "assignedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."TicketAssignment" OWNER TO zooma;

--
-- Name: TicketMessage; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."TicketMessage" (
    id text NOT NULL,
    "ticketId" text NOT NULL,
    body text NOT NULL,
    "senderId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."TicketMessage" OWNER TO zooma;

--
-- Name: User; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    name text,
    "avatarUrl" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO zooma;

--
-- Name: Website; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."Website" (
    id text NOT NULL,
    "tenantId" text NOT NULL,
    domain text,
    status text DEFAULT 'PLANNING'::text NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Website" OWNER TO zooma;

--
-- Name: WebsiteDeployment; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public."WebsiteDeployment" (
    id text NOT NULL,
    "websiteId" text NOT NULL,
    status text NOT NULL,
    url text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."WebsiteDeployment" OWNER TO zooma;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: zooma
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO zooma;

--
-- Data for Name: ActivityEvent; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ActivityEvent" (id, type, metadata, "createdAt") FROM stdin;
cmsadq9sn00342nf4rei79fey	DEMO_SEED_COMPLETED	{"tenantId": "cmsadq9rz00202nf4pfj2c19h"}	2026-08-01 13:00:38.039
cmsadq9tf00492nf4ywlozng8	DEMO_SEED_COMPLETED	{"tenantId": "cmsadq9so00352nf4zqbqwy94"}	2026-08-01 13:00:38.067
\.


--
-- Data for Name: ApprovalDecision; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ApprovalDecision" (id, "requestId", "deciderId", decision, comments, "createdAt") FROM stdin;
cmsadq9si002v2nf4hrsghjoh	cmsadq9sh002t2nf4ksu3u1zf	cmsadq9s000212nf4igtc0333	APPROVED	Looks good.	2026-08-01 13:00:38.035
cmsadq9t700402nf4gb4kouvy	cmsadq9t6003y2nf4gbx3mpzb	cmsadq9sp00362nf40lcfttp6	APPROVED	Looks good.	2026-08-01 13:00:38.059
\.


--
-- Data for Name: ApprovalRequest; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ApprovalRequest" (id, "tenantId", "contentItemId", status, "createdAt", "updatedAt") FROM stdin;
cmsadq9sg002r2nf4p6h5v3f4	cmsadq9rz00202nf4pfj2c19h	cmsadq9sf002p2nf4rmka3okl	PENDING	2026-08-01 13:00:38.033	2026-08-01 13:00:38.033
cmsadq9sh002t2nf4ksu3u1zf	cmsadq9rz00202nf4pfj2c19h	cmsadq9sf002p2nf4rmka3okl	COMPLETED	2026-08-01 13:00:38.034	2026-08-01 13:00:38.034
cmsadq9t5003w2nf4chcmy0y6	cmsadq9so00352nf4zqbqwy94	cmsadq9t4003u2nf41yh6w8s9	PENDING	2026-08-01 13:00:38.057	2026-08-01 13:00:38.057
cmsadq9t6003y2nf4gbx3mpzb	cmsadq9so00352nf4zqbqwy94	cmsadq9t4003u2nf41yh6w8s9	COMPLETED	2026-08-01 13:00:38.058	2026-08-01 13:00:38.058
\.


--
-- Data for Name: AuditEvent; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."AuditEvent" (id, "eventType", "actorUserId", "actorRoleCtx", "tenantId", "resourceType", "resourceId", "requestId", metadata, success, "ipAddress", "userAgent", "createdAt") FROM stdin;
\.


--
-- Data for Name: ClientProfile; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ClientProfile" (id, "tenantId", "companyName", industry, "taxId", "deletedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Commission; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Commission" (id, "agentId", amount, currency, status, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Contact; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Contact" (id, "tenantId", name, email, phone, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ContentItem; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ContentItem" (id, "tenantId", title, status, "deletedAt", "createdAt", "updatedAt") FROM stdin;
cmsadq9sf002p2nf4rmka3okl	cmsadq9rz00202nf4pfj2c19h	Demo Content 1	REVIEW	\N	2026-08-01 13:00:38.032	2026-08-01 13:00:38.032
cmsadq9t4003u2nf41yh6w8s9	cmsadq9so00352nf4zqbqwy94	Demo Content 2	REVIEW	\N	2026-08-01 13:00:38.056	2026-08-01 13:00:38.056
\.


--
-- Data for Name: ContentRevision; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ContentRevision" (id, "contentItemId", body, "createdAt") FROM stdin;
\.


--
-- Data for Name: FileAsset; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."FileAsset" (id, "tenantId", "storageKey", filename, "mimeType", "sizeBytes", status, "deletedAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FollowUp; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."FollowUp" (id, "leadId", notes, "scheduledAt", "completedAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: Invoice; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Invoice" (id, "tenantId", number, total, currency, status, "dueDate", "createdAt", "updatedAt") FROM stdin;
cmsadq9s8002a2nf4bofj5if0	cmsadq9rz00202nf4pfj2c19h	INV-DEMO-1-001	5000.00	SAR	PAID	2026-07-22 13:00:38.024	2026-08-01 13:00:38.024	2026-08-01 13:00:38.024
cmsadq9s9002c2nf4e6vcbepg	cmsadq9rz00202nf4pfj2c19h	INV-DEMO-1-002	5000.00	SAR	PENDING	2026-08-11 13:00:38.025	2026-08-01 13:00:38.025	2026-08-01 13:00:38.025
cmsadq9sa002e2nf4ld2vhx7t	cmsadq9rz00202nf4pfj2c19h	INV-DEMO-1-003	5000.00	SAR	OVERDUE	2026-07-02 13:00:38.026	2026-08-01 13:00:38.026	2026-08-01 13:00:38.026
cmsadq9sv003f2nf4t8k5sotd	cmsadq9so00352nf4zqbqwy94	INV-DEMO-2-001	5000.00	SAR	PAID	2026-07-22 13:00:38.047	2026-08-01 13:00:38.047	2026-08-01 13:00:38.047
cmsadq9sx003h2nf4gijry0a4	cmsadq9so00352nf4zqbqwy94	INV-DEMO-2-002	5000.00	SAR	PENDING	2026-08-11 13:00:38.048	2026-08-01 13:00:38.049	2026-08-01 13:00:38.049
cmsadq9sy003j2nf4lbaejrks	cmsadq9so00352nf4zqbqwy94	INV-DEMO-2-003	5000.00	SAR	OVERDUE	2026-07-02 13:00:38.05	2026-08-01 13:00:38.05	2026-08-01 13:00:38.05
\.


--
-- Data for Name: InvoiceItem; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."InvoiceItem" (id, "invoiceId", description, amount) FROM stdin;
\.


--
-- Data for Name: Lead; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Lead" (id, "tenantId", "firstName", "lastName", email, phone, status, source, "deletedAt", "createdAt", "updatedAt", "companyName", notes) FROM stdin;
cmsadq9rr001p2nf4zo8bhi9j	cmsadq9rh001f2nf41rslv4qe	Acme	Corp Lead	lead@acme.com	+966500000001	NEW	\N	\N	2026-08-01 13:00:38.008	2026-08-01 13:00:38.008	Acme Corp	\N
cmsadq9rt001r2nf48e8jffx8	cmsadq9rh001f2nf41rslv4qe	Stark	Industries	stark@stark.com	\N	QUALIFIED	\N	\N	2026-08-01 13:00:38.009	2026-08-01 13:00:38.009	Stark Industries	\N
cmsadq9ru001t2nf4w4aux7k8	cmsadq9rh001f2nf41rslv4qe	Wayne	Enterprises	bruce@wayne.com	\N	WON	\N	\N	2026-08-01 13:00:38.01	2026-08-01 13:00:38.01	Wayne Enterprises	\N
\.


--
-- Data for Name: LeadAssignment; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."LeadAssignment" (id, "leadId", "assigneeId", "assignedAt") FROM stdin;
\.


--
-- Data for Name: MagicLinkToken; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."MagicLinkToken" (id, "userId", "expiresAt", "consumedAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: Membership; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Membership" (id, "userId", "tenantId", active, "createdAt", "updatedAt") FROM stdin;
cmsadq9rm001k2nf4re5vwk2e	cmsadq9ri001g2nf4yrnhnj0h	cmsadq9rh001f2nf41rslv4qe	t	2026-08-01 13:00:38.002	2026-08-01 13:00:38.002
cmsadq9rm001l2nf49sd1fk7e	cmsadq9rk001h2nf44t7x66ih	cmsadq9rh001f2nf41rslv4qe	t	2026-08-01 13:00:38.002	2026-08-01 13:00:38.002
cmsadq9rm001m2nf4buginwz6	cmsadq9rk001i2nf4vz2v8yjv	cmsadq9rh001f2nf41rslv4qe	t	2026-08-01 13:00:38.002	2026-08-01 13:00:38.002
cmsadq9rm001n2nf4d6npqwne	cmsadq9rl001j2nf43h7a1igl	cmsadq9rh001f2nf41rslv4qe	t	2026-08-01 13:00:38.002	2026-08-01 13:00:38.002
cmsadq9s200242nf4475azqhe	cmsadq9s000212nf4igtc0333	cmsadq9rz00202nf4pfj2c19h	t	2026-08-01 13:00:38.018	2026-08-01 13:00:38.018
cmsadq9s400262nf429u505w2	cmsadq9s100222nf4bs0epd4a	cmsadq9rz00202nf4pfj2c19h	t	2026-08-01 13:00:38.02	2026-08-01 13:00:38.02
cmsadq9sr00392nf4i8wmy05m	cmsadq9sp00362nf40lcfttp6	cmsadq9so00352nf4zqbqwy94	t	2026-08-01 13:00:38.043	2026-08-01 13:00:38.043
cmsadq9ss003b2nf42ra3seeh	cmsadq9sq00372nf4kn2u47jg	cmsadq9so00352nf4zqbqwy94	t	2026-08-01 13:00:38.045	2026-08-01 13:00:38.045
\.


--
-- Data for Name: MembershipRole; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."MembershipRole" ("membershipId", "roleId", "createdAt") FROM stdin;
cmsadq9rm001k2nf4re5vwk2e	cmsadq9r5001a2nf4anh2e9e0	2026-08-01 13:00:38.006
cmsadq9rm001l2nf49sd1fk7e	cmsadq9r9001b2nf4yfc2euij	2026-08-01 13:00:38.006
cmsadq9rm001m2nf4buginwz6	cmsadq9rc001c2nf4pw1wdwo9	2026-08-01 13:00:38.006
cmsadq9rm001n2nf4d6npqwne	cmsadq9re001d2nf4ea16gcrm	2026-08-01 13:00:38.006
cmsadq9s200242nf4475azqhe	cmsadq9r200182nf4xx74utxi	2026-08-01 13:00:38.018
cmsadq9s400262nf429u505w2	cmsadq9r300192nf4lqpuunvd	2026-08-01 13:00:38.02
cmsadq9sr00392nf4i8wmy05m	cmsadq9r200182nf4xx74utxi	2026-08-01 13:00:38.043
cmsadq9ss003b2nf42ra3seeh	cmsadq9r300192nf4lqpuunvd	2026-08-01 13:00:38.045
\.


--
-- Data for Name: MfaCredential; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."MfaCredential" (id, "userId", type, secret, active, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Notification; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Notification" (id, "userId", title, body, "readAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: OnboardingSubmission; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."OnboardingSubmission" (id, data, status, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Opportunity; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Opportunity" (id, "tenantId", title, value, currency, stage, "createdAt", "updatedAt") FROM stdin;
cmsadq9rv001v2nf41q7a3dj7	cmsadq9rh001f2nf41rslv4qe	Acme Corp Website Revamp	15000.00	SAR	OPEN	2026-08-01 13:00:38.011	2026-08-01 13:00:38.011
\.


--
-- Data for Name: PaymentRecord; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."PaymentRecord" (id, "invoiceId", amount, currency, "providerEventId", status, "createdAt") FROM stdin;
\.


--
-- Data for Name: Permission; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Permission" (id, action, description, "createdAt") FROM stdin;
cmsadq9qz00002nf4ngz7zu04	admin.dashboard.read	\N	2026-08-01 13:00:37.98
cmsadq9qz00012nf4so3rnvuh	admin.clients.read	\N	2026-08-01 13:00:37.98
cmsadq9qz00022nf4twknwoh7	admin.clients.create	\N	2026-08-01 13:00:37.98
cmsadq9qz00032nf4fkjzh1rr	admin.clients.update	\N	2026-08-01 13:00:37.98
cmsadq9qz00042nf4k30lqi4o	admin.clients.suspend	\N	2026-08-01 13:00:37.98
cmsadq9qz00052nf4sndv9axd	admin.clients.restore	\N	2026-08-01 13:00:37.98
cmsadq9qz00062nf43ji9tzku	admin.projects.read	\N	2026-08-01 13:00:37.98
cmsadq9qz00072nf4fnk28uks	admin.projects.create	\N	2026-08-01 13:00:37.98
cmsadq9qz00082nf4te1ytj58	admin.projects.update	\N	2026-08-01 13:00:37.98
cmsadq9qz00092nf4hbuy846q	admin.projects.assign	\N	2026-08-01 13:00:37.98
cmsadq9qz000a2nf4zkp1z43f	admin.websites.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000b2nf47l24357r	admin.websites.update	\N	2026-08-01 13:00:37.98
cmsadq9qz000c2nf4n92p3bb3	admin.websites.deploy	\N	2026-08-01 13:00:37.98
cmsadq9qz000d2nf4e8whe68x	admin.content.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000e2nf4d08pdtyr	admin.content.update	\N	2026-08-01 13:00:37.98
cmsadq9qz000f2nf48igmb86o	admin.content.assign	\N	2026-08-01 13:00:37.98
cmsadq9qz000g2nf4up8xtpd3	admin.approvals.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000h2nf4hdebruor	admin.approvals.manage	\N	2026-08-01 13:00:37.98
cmsadq9qz000i2nf4kn02zt5p	admin.support.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000j2nf4yk6j23ba	admin.support.reply	\N	2026-08-01 13:00:37.98
cmsadq9qz000k2nf4bm1x4nzm	admin.support.assign	\N	2026-08-01 13:00:37.98
cmsadq9qz000l2nf47ct92cqg	admin.support.change_status	\N	2026-08-01 13:00:37.98
cmsadq9qz000m2nf421hajrus	admin.crm.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000n2nf4gbfy41qr	admin.crm.manage	\N	2026-08-01 13:00:37.98
cmsadq9qz000o2nf4qe8d8spp	admin.crm.assign	\N	2026-08-01 13:00:37.98
cmsadq9qz000p2nf40s1d0yva	admin.subscriptions.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000q2nf43fndemlf	admin.subscriptions.manage	\N	2026-08-01 13:00:37.98
cmsadq9qz000r2nf43y0v9nue	admin.invoices.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000s2nf4c034nvv2	admin.invoices.create	\N	2026-08-01 13:00:37.98
cmsadq9qz000t2nf4oy09pkl3	admin.invoices.correct	\N	2026-08-01 13:00:37.98
cmsadq9qz000u2nf43hvaeazx	admin.team.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000v2nf4mztwbk4i	admin.team.manage	\N	2026-08-01 13:00:37.98
cmsadq9qz000w2nf4ld0gpb46	admin.sales_agents.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000x2nf46wzabr3d	admin.sales_agents.manage	\N	2026-08-01 13:00:37.98
cmsadq9qz000y2nf4y1eruxxg	admin.reports.read	\N	2026-08-01 13:00:37.98
cmsadq9qz000z2nf4i4g8fic0	admin.reports.export	\N	2026-08-01 13:00:37.98
cmsadq9qz00102nf483rlb0fn	admin.audit.read	\N	2026-08-01 13:00:37.98
cmsadq9qz00112nf46xeq3ody	admin.audit.export	\N	2026-08-01 13:00:37.98
cmsadq9qz00122nf4wora3tqv	admin.settings.read	\N	2026-08-01 13:00:37.98
cmsadq9qz00132nf4zoyjl2tk	admin.settings.manage	\N	2026-08-01 13:00:37.98
cmsadq9qz00142nf4u9uctij7	admin.security.manage	\N	2026-08-01 13:00:37.98
cmsadq9r000152nf48ywovric	admin.roles.manage	\N	2026-08-01 13:00:37.98
cmsadq9r000162nf4e7dxhjpo	admin.permissions.manage	\N	2026-08-01 13:00:37.98
cmsadq9r000172nf4q6gipinl	admin.tenants.purge	\N	2026-08-01 13:00:37.98
\.


--
-- Data for Name: Plan; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Plan" (id, name, price, currency, active, "createdAt", "updatedAt") FROM stdin;
cmsadq9rg001e2nf4t37romek	Demo Plan	5000.00	SAR	t	2026-08-01 13:00:37.996	2026-08-01 13:00:37.996
\.


--
-- Data for Name: Project; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Project" (id, "tenantId", name, description, status, "deletedAt", "createdAt", "updatedAt") FROM stdin;
cmsadq9sb002g2nf4tk6ulxab	cmsadq9rz00202nf4pfj2c19h	Demo Active Project (Client 1)	Currently ongoing project.	ACTIVE	\N	2026-08-01 13:00:38.027	2026-08-01 13:00:38.027
cmsadq9sc002i2nf4153iux8c	cmsadq9rz00202nf4pfj2c19h	Demo Completed Project (Client 1)	Finished project.	COMPLETED	\N	2026-08-01 13:00:38.029	2026-08-01 13:00:38.029
cmsadq9sz003l2nf4jocoi0ev	cmsadq9so00352nf4zqbqwy94	Demo Active Project (Client 2)	Currently ongoing project.	ACTIVE	\N	2026-08-01 13:00:38.051	2026-08-01 13:00:38.051
cmsadq9t0003n2nf4ot8yzksb	cmsadq9so00352nf4zqbqwy94	Demo Completed Project (Client 2)	Finished project.	COMPLETED	\N	2026-08-01 13:00:38.052	2026-08-01 13:00:38.052
\.


--
-- Data for Name: ProjectMember; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ProjectMember" (id, "projectId", "userId", "createdAt") FROM stdin;
\.


--
-- Data for Name: Quote; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Quote" (id, "tenantId", "opportunityId", total, currency, status, "expiresAt", "createdAt", "updatedAt") FROM stdin;
cmsadq9rw001x2nf4fik5z8rl	cmsadq9rh001f2nf41rslv4qe	cmsadq9rv001v2nf41q7a3dj7	15000.00	SAR	DRAFT	\N	2026-08-01 13:00:38.013	2026-08-01 13:00:38.013
\.


--
-- Data for Name: QuoteItem; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."QuoteItem" (id, "quoteId", description, quantity, "unitPrice") FROM stdin;
cmsadq9rw001y2nf4wxtgunfr	cmsadq9rw001x2nf4fik5z8rl	Website Design	1	10000.00
cmsadq9rw001z2nf4lf24f9p9	cmsadq9rw001x2nf4fik5z8rl	SEO Setup	1	5000.00
\.


--
-- Data for Name: RecoveryCode; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."RecoveryCode" (id, "userId", hash, "usedAt", "createdAt") FROM stdin;
\.


--
-- Data for Name: Role; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Role" (id, name, description, "createdAt", "updatedAt") FROM stdin;
cmsadq9r200182nf4xx74utxi	CLIENT_OWNER	Client Owner	2026-08-01 13:00:37.983	2026-08-01 13:00:37.983
cmsadq9r300192nf4lqpuunvd	CLIENT_MEMBER	Client Member	2026-08-01 13:00:37.984	2026-08-01 13:00:37.984
cmsadq9r5001a2nf4anh2e9e0	SUPER_ADMIN	Super Admin	2026-08-01 13:00:37.985	2026-08-01 13:00:37.985
cmsadq9r9001b2nf4yfc2euij	OPERATIONS_MANAGER	Operations Manager	2026-08-01 13:00:37.99	2026-08-01 13:00:37.99
cmsadq9rc001c2nf4pw1wdwo9	SALES_MANAGER	Sales Manager	2026-08-01 13:00:37.993	2026-08-01 13:00:37.993
cmsadq9re001d2nf4ea16gcrm	DEVELOPER_SUPPORT	Support Agent	2026-08-01 13:00:37.995	2026-08-01 13:00:37.995
\.


--
-- Data for Name: RolePermission; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."RolePermission" ("roleId", "permissionId", "createdAt") FROM stdin;
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00002nf4ngz7zu04	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00012nf4so3rnvuh	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00022nf4twknwoh7	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00032nf4fkjzh1rr	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00042nf4k30lqi4o	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00052nf4sndv9axd	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00062nf43ji9tzku	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00072nf4fnk28uks	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00082nf4te1ytj58	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00092nf4hbuy846q	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000a2nf4zkp1z43f	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000b2nf47l24357r	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000c2nf4n92p3bb3	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000d2nf4e8whe68x	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000e2nf4d08pdtyr	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000f2nf48igmb86o	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000g2nf4up8xtpd3	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000h2nf4hdebruor	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000i2nf4kn02zt5p	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000j2nf4yk6j23ba	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000k2nf4bm1x4nzm	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000l2nf47ct92cqg	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000m2nf421hajrus	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000n2nf4gbfy41qr	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000o2nf4qe8d8spp	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000p2nf40s1d0yva	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000q2nf43fndemlf	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000r2nf43y0v9nue	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000s2nf4c034nvv2	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000t2nf4oy09pkl3	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000u2nf43hvaeazx	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000v2nf4mztwbk4i	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000w2nf4ld0gpb46	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000x2nf46wzabr3d	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000y2nf4y1eruxxg	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz000z2nf4i4g8fic0	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00102nf483rlb0fn	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00112nf46xeq3ody	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00122nf4wora3tqv	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00132nf4zoyjl2tk	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9qz00142nf4u9uctij7	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9r000152nf48ywovric	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9r000162nf4e7dxhjpo	2026-08-01 13:00:37.985
cmsadq9r5001a2nf4anh2e9e0	cmsadq9r000172nf4q6gipinl	2026-08-01 13:00:37.985
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00002nf4ngz7zu04	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00012nf4so3rnvuh	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00022nf4twknwoh7	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00032nf4fkjzh1rr	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00042nf4k30lqi4o	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00052nf4sndv9axd	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00062nf43ji9tzku	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00072nf4fnk28uks	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00082nf4te1ytj58	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz00092nf4hbuy846q	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000a2nf4zkp1z43f	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000b2nf47l24357r	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000c2nf4n92p3bb3	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000d2nf4e8whe68x	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000e2nf4d08pdtyr	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000f2nf48igmb86o	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000g2nf4up8xtpd3	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000h2nf4hdebruor	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000i2nf4kn02zt5p	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000j2nf4yk6j23ba	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000k2nf4bm1x4nzm	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000l2nf47ct92cqg	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000y2nf4y1eruxxg	2026-08-01 13:00:37.99
cmsadq9r9001b2nf4yfc2euij	cmsadq9qz000z2nf4i4g8fic0	2026-08-01 13:00:37.99
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz00002nf4ngz7zu04	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz00012nf4so3rnvuh	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000m2nf421hajrus	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000n2nf4gbfy41qr	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000o2nf4qe8d8spp	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000w2nf4ld0gpb46	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000x2nf46wzabr3d	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000y2nf4y1eruxxg	2026-08-01 13:00:37.993
cmsadq9rc001c2nf4pw1wdwo9	cmsadq9qz000z2nf4i4g8fic0	2026-08-01 13:00:37.993
cmsadq9re001d2nf4ea16gcrm	cmsadq9qz00002nf4ngz7zu04	2026-08-01 13:00:37.995
cmsadq9re001d2nf4ea16gcrm	cmsadq9qz00012nf4so3rnvuh	2026-08-01 13:00:37.995
cmsadq9re001d2nf4ea16gcrm	cmsadq9qz000a2nf4zkp1z43f	2026-08-01 13:00:37.995
cmsadq9re001d2nf4ea16gcrm	cmsadq9qz000i2nf4kn02zt5p	2026-08-01 13:00:37.995
cmsadq9re001d2nf4ea16gcrm	cmsadq9qz000j2nf4yk6j23ba	2026-08-01 13:00:37.995
cmsadq9re001d2nf4ea16gcrm	cmsadq9qz000l2nf47ct92cqg	2026-08-01 13:00:37.995
\.


--
-- Data for Name: ServiceRequest; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."ServiceRequest" (id, description, status, "createdAt", "updatedAt", category, "tenantId", title) FROM stdin;
\.


--
-- Data for Name: Session; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Session" (id, "userId", "expiresAt", "lastUsedAt", "ipAddress", "userAgent", "createdAt", "mfaAssuranceExpiresAt", "mfaVerifiedAt") FROM stdin;
\.


--
-- Data for Name: Subscription; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Subscription" (id, "tenantId", "planId", status, "currentPeriodStart", "currentPeriodEnd", "createdAt", "updatedAt") FROM stdin;
cmsadq9s600282nf41b4tcmpt	cmsadq9rz00202nf4pfj2c19h	cmsadq9rg001e2nf4t37romek	ACTIVE	2026-08-01 13:00:38.022	2026-09-01 13:00:38.022	2026-08-01 13:00:38.023	2026-08-01 13:00:38.023
cmsadq9su003d2nf4fnwqesd2	cmsadq9so00352nf4zqbqwy94	cmsadq9rg001e2nf4t37romek	ACTIVE	2026-08-01 13:00:38.046	2026-09-01 13:00:38.046	2026-08-01 13:00:38.046	2026-08-01 13:00:38.046
\.


--
-- Data for Name: SystemSetting; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."SystemSetting" (id, key, value, "updatedAt") FROM stdin;
\.


--
-- Data for Name: Task; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Task" (id, "projectId", title, description, status, "createdAt", "updatedAt") FROM stdin;
cmsadq9sd002j2nf4dbsuj7tl	cmsadq9sb002g2nf4tk6ulxab	Demo Task TODO	\N	TODO	2026-08-01 13:00:38.03	2026-08-01 13:00:38.03
cmsadq9sd002k2nf4ogizug3m	cmsadq9sb002g2nf4tk6ulxab	Demo Task IN_PROGRESS	\N	IN_PROGRESS	2026-08-01 13:00:38.03	2026-08-01 13:00:38.03
cmsadq9sd002l2nf4qz3arab4	cmsadq9sb002g2nf4tk6ulxab	Demo Task DONE	\N	DONE	2026-08-01 13:00:38.03	2026-08-01 13:00:38.03
cmsadq9t1003o2nf40hwfnitr	cmsadq9sz003l2nf4jocoi0ev	Demo Task TODO	\N	TODO	2026-08-01 13:00:38.053	2026-08-01 13:00:38.053
cmsadq9t1003p2nf4j49urnrq	cmsadq9sz003l2nf4jocoi0ev	Demo Task IN_PROGRESS	\N	IN_PROGRESS	2026-08-01 13:00:38.053	2026-08-01 13:00:38.053
cmsadq9t1003q2nf4qaelnk27	cmsadq9sz003l2nf4jocoi0ev	Demo Task DONE	\N	DONE	2026-08-01 13:00:38.053	2026-08-01 13:00:38.053
\.


--
-- Data for Name: Tenant; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Tenant" (id, name, slug, "createdAt", "updatedAt", kind) FROM stdin;
cmsadq9rh001f2nf41rslv4qe	ZOOMA Internal (Demo)	zooma-internal-demo	2026-08-01 13:00:37.997	2026-08-01 13:00:37.997	INTERNAL
cmsadq9rz00202nf4pfj2c19h	Demo Client 1	demo-client-1	2026-08-01 13:00:38.016	2026-08-01 13:00:38.016	CLIENT
cmsadq9so00352nf4zqbqwy94	Demo Client 2	demo-client-2	2026-08-01 13:00:38.04	2026-08-01 13:00:38.04	CLIENT
\.


--
-- Data for Name: TenantSetting; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."TenantSetting" (id, "tenantId", key, value, "updatedAt") FROM stdin;
\.


--
-- Data for Name: Ticket; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Ticket" (id, "tenantId", subject, status, priority, "deletedAt", "createdAt", "updatedAt") FROM stdin;
cmsadq9sj002x2nf493y51az6	cmsadq9rz00202nf4pfj2c19h	Demo Open Ticket 1	OPEN	HIGH	\N	2026-08-01 13:00:38.036	2026-08-01 13:00:38.036
cmsadq9sl00312nf4ok9er89u	cmsadq9rz00202nf4pfj2c19h	Demo Closed Ticket 1	CLOSED	NORMAL	\N	2026-08-01 13:00:38.038	2026-08-01 13:00:38.038
cmsadq9t800422nf4anizipep	cmsadq9so00352nf4zqbqwy94	Demo Open Ticket 2	OPEN	HIGH	\N	2026-08-01 13:00:38.06	2026-08-01 13:00:38.06
cmsadq9td00462nf4e4st0qzz	cmsadq9so00352nf4zqbqwy94	Demo Closed Ticket 2	CLOSED	NORMAL	\N	2026-08-01 13:00:38.065	2026-08-01 13:00:38.065
\.


--
-- Data for Name: TicketAssignment; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."TicketAssignment" (id, "ticketId", "assigneeId", "assignedAt") FROM stdin;
\.


--
-- Data for Name: TicketMessage; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."TicketMessage" (id, "ticketId", body, "senderId", "createdAt") FROM stdin;
cmsadq9sk002z2nf4ilnb6zms	cmsadq9sj002x2nf493y51az6	This is a demo open ticket message.	cmsadq9s000212nf4igtc0333	2026-08-01 13:00:38.037
cmsadq9sm00332nf4cghs3i5y	cmsadq9sl00312nf4ok9er89u	This is a demo closed ticket message.	cmsadq9s000212nf4igtc0333	2026-08-01 13:00:38.038
cmsadq9tc00442nf4ct94bv7a	cmsadq9t800422nf4anizipep	This is a demo open ticket message.	cmsadq9sp00362nf40lcfttp6	2026-08-01 13:00:38.064
cmsadq9te00482nf489ohq7ef	cmsadq9td00462nf4e4st0qzz	This is a demo closed ticket message.	cmsadq9sp00362nf40lcfttp6	2026-08-01 13:00:38.066
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."User" (id, email, name, "avatarUrl", "createdAt", "updatedAt") FROM stdin;
cmsadq9ri001g2nf4yrnhnj0h	admin@demo.zooma.local	Demo Admin	\N	2026-08-01 13:00:37.999	2026-08-01 13:00:37.999
cmsadq9rk001h2nf44t7x66ih	ops@demo.zooma.local	Demo Ops Manager	\N	2026-08-01 13:00:38	2026-08-01 13:00:38
cmsadq9rk001i2nf4vz2v8yjv	sales@demo.zooma.local	Demo Sales Manager	\N	2026-08-01 13:00:38.001	2026-08-01 13:00:38.001
cmsadq9rl001j2nf43h7a1igl	support@demo.zooma.local	Demo Support	\N	2026-08-01 13:00:38.002	2026-08-01 13:00:38.002
cmsadq9s000212nf4igtc0333	owner1@demo.client.local	Client 1 Owner	\N	2026-08-01 13:00:38.017	2026-08-01 13:00:38.017
cmsadq9s100222nf4bs0epd4a	member1@demo.client.local	Client 1 Member	\N	2026-08-01 13:00:38.017	2026-08-01 13:00:38.017
cmsadq9sp00362nf40lcfttp6	owner2@demo.client.local	Client 2 Owner	\N	2026-08-01 13:00:38.041	2026-08-01 13:00:38.041
cmsadq9sq00372nf4kn2u47jg	member2@demo.client.local	Client 2 Member	\N	2026-08-01 13:00:38.042	2026-08-01 13:00:38.042
\.


--
-- Data for Name: Website; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."Website" (id, "tenantId", domain, status, "deletedAt", "createdAt", "updatedAt") FROM stdin;
cmsadq9se002n2nf4y6zezm51	cmsadq9rz00202nf4pfj2c19h	demo-client-1.local	PUBLISHED	\N	2026-08-01 13:00:38.031	2026-08-01 13:00:38.031
cmsadq9t2003s2nf49yi3a54j	cmsadq9so00352nf4zqbqwy94	demo-client-2.local	PUBLISHED	\N	2026-08-01 13:00:38.055	2026-08-01 13:00:38.055
\.


--
-- Data for Name: WebsiteDeployment; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public."WebsiteDeployment" (id, "websiteId", status, url, "createdAt") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: zooma
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
d9e5e783-350d-4d1d-8349-97d1168ac557	a70d40674364cbbebab10f6021268b91038d45eaff801a6c74f3de846bf4ec8c	2026-08-01 11:35:00.13808+00	20260801104742_init	\N	\N	2026-08-01 11:34:59.966114+00	1
cb85c754-bda0-444f-a9db-cd28298f4f15	e54f52c0787f3bd61fad02c1d9d5e2b62eb029f9b50b49a0280703fba07cfd2e	2026-08-01 11:35:00.142506+00	20260801112635_add_lead_company_notes	\N	\N	2026-08-01 11:35:00.138834+00	1
7e0ed351-2090-4e5a-ae3d-9d7c7def18b8	e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855	2026-08-01 12:18:31.484486+00	20260801151813_add_tenant_kind	\N	\N	2026-08-01 12:18:31.481637+00	1
6abb7454-73ba-4e9e-ac44-bd3701fad5ce	25f916d3da285ea1b6bc0929c16cbfb6e0a7d0b62c2775fe5f8e923c01838d8d	2026-08-01 12:18:31.489375+00	20260801151824_add_tenant_kind	\N	\N	2026-08-01 12:18:31.484992+00	1
\.


--
-- Name: ActivityEvent ActivityEvent_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ActivityEvent"
    ADD CONSTRAINT "ActivityEvent_pkey" PRIMARY KEY (id);


--
-- Name: ApprovalDecision ApprovalDecision_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ApprovalDecision"
    ADD CONSTRAINT "ApprovalDecision_pkey" PRIMARY KEY (id);


--
-- Name: ApprovalRequest ApprovalRequest_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ApprovalRequest"
    ADD CONSTRAINT "ApprovalRequest_pkey" PRIMARY KEY (id);


--
-- Name: AuditEvent AuditEvent_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."AuditEvent"
    ADD CONSTRAINT "AuditEvent_pkey" PRIMARY KEY (id);


--
-- Name: ClientProfile ClientProfile_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ClientProfile"
    ADD CONSTRAINT "ClientProfile_pkey" PRIMARY KEY (id);


--
-- Name: Commission Commission_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Commission"
    ADD CONSTRAINT "Commission_pkey" PRIMARY KEY (id);


--
-- Name: Contact Contact_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Contact"
    ADD CONSTRAINT "Contact_pkey" PRIMARY KEY (id);


--
-- Name: ContentItem ContentItem_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ContentItem"
    ADD CONSTRAINT "ContentItem_pkey" PRIMARY KEY (id);


--
-- Name: ContentRevision ContentRevision_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ContentRevision"
    ADD CONSTRAINT "ContentRevision_pkey" PRIMARY KEY (id);


--
-- Name: FileAsset FileAsset_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."FileAsset"
    ADD CONSTRAINT "FileAsset_pkey" PRIMARY KEY (id);


--
-- Name: FollowUp FollowUp_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_pkey" PRIMARY KEY (id);


--
-- Name: InvoiceItem InvoiceItem_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."InvoiceItem"
    ADD CONSTRAINT "InvoiceItem_pkey" PRIMARY KEY (id);


--
-- Name: Invoice Invoice_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Invoice"
    ADD CONSTRAINT "Invoice_pkey" PRIMARY KEY (id);


--
-- Name: LeadAssignment LeadAssignment_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."LeadAssignment"
    ADD CONSTRAINT "LeadAssignment_pkey" PRIMARY KEY (id);


--
-- Name: Lead Lead_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_pkey" PRIMARY KEY (id);


--
-- Name: MagicLinkToken MagicLinkToken_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MagicLinkToken"
    ADD CONSTRAINT "MagicLinkToken_pkey" PRIMARY KEY (id);


--
-- Name: MembershipRole MembershipRole_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MembershipRole"
    ADD CONSTRAINT "MembershipRole_pkey" PRIMARY KEY ("membershipId", "roleId");


--
-- Name: Membership Membership_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Membership"
    ADD CONSTRAINT "Membership_pkey" PRIMARY KEY (id);


--
-- Name: MfaCredential MfaCredential_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MfaCredential"
    ADD CONSTRAINT "MfaCredential_pkey" PRIMARY KEY (id);


--
-- Name: Notification Notification_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY (id);


--
-- Name: OnboardingSubmission OnboardingSubmission_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."OnboardingSubmission"
    ADD CONSTRAINT "OnboardingSubmission_pkey" PRIMARY KEY (id);


--
-- Name: Opportunity Opportunity_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Opportunity"
    ADD CONSTRAINT "Opportunity_pkey" PRIMARY KEY (id);


--
-- Name: PaymentRecord PaymentRecord_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."PaymentRecord"
    ADD CONSTRAINT "PaymentRecord_pkey" PRIMARY KEY (id);


--
-- Name: Permission Permission_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Permission"
    ADD CONSTRAINT "Permission_pkey" PRIMARY KEY (id);


--
-- Name: Plan Plan_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Plan"
    ADD CONSTRAINT "Plan_pkey" PRIMARY KEY (id);


--
-- Name: ProjectMember ProjectMember_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ProjectMember"
    ADD CONSTRAINT "ProjectMember_pkey" PRIMARY KEY (id);


--
-- Name: Project Project_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_pkey" PRIMARY KEY (id);


--
-- Name: QuoteItem QuoteItem_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."QuoteItem"
    ADD CONSTRAINT "QuoteItem_pkey" PRIMARY KEY (id);


--
-- Name: Quote Quote_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Quote"
    ADD CONSTRAINT "Quote_pkey" PRIMARY KEY (id);


--
-- Name: RecoveryCode RecoveryCode_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."RecoveryCode"
    ADD CONSTRAINT "RecoveryCode_pkey" PRIMARY KEY (id);


--
-- Name: RolePermission RolePermission_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."RolePermission"
    ADD CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId", "permissionId");


--
-- Name: Role Role_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Role"
    ADD CONSTRAINT "Role_pkey" PRIMARY KEY (id);


--
-- Name: ServiceRequest ServiceRequest_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ServiceRequest"
    ADD CONSTRAINT "ServiceRequest_pkey" PRIMARY KEY (id);


--
-- Name: Session Session_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Session"
    ADD CONSTRAINT "Session_pkey" PRIMARY KEY (id);


--
-- Name: Subscription Subscription_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_pkey" PRIMARY KEY (id);


--
-- Name: SystemSetting SystemSetting_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."SystemSetting"
    ADD CONSTRAINT "SystemSetting_pkey" PRIMARY KEY (id);


--
-- Name: Task Task_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_pkey" PRIMARY KEY (id);


--
-- Name: TenantSetting TenantSetting_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."TenantSetting"
    ADD CONSTRAINT "TenantSetting_pkey" PRIMARY KEY (id);


--
-- Name: Tenant Tenant_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Tenant"
    ADD CONSTRAINT "Tenant_pkey" PRIMARY KEY (id);


--
-- Name: TicketAssignment TicketAssignment_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."TicketAssignment"
    ADD CONSTRAINT "TicketAssignment_pkey" PRIMARY KEY (id);


--
-- Name: TicketMessage TicketMessage_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."TicketMessage"
    ADD CONSTRAINT "TicketMessage_pkey" PRIMARY KEY (id);


--
-- Name: Ticket Ticket_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Ticket"
    ADD CONSTRAINT "Ticket_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: WebsiteDeployment WebsiteDeployment_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."WebsiteDeployment"
    ADD CONSTRAINT "WebsiteDeployment_pkey" PRIMARY KEY (id);


--
-- Name: Website Website_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Website"
    ADD CONSTRAINT "Website_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: ApprovalRequest_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "ApprovalRequest_tenantId_idx" ON public."ApprovalRequest" USING btree ("tenantId");


--
-- Name: AuditEvent_actorUserId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "AuditEvent_actorUserId_idx" ON public."AuditEvent" USING btree ("actorUserId");


--
-- Name: AuditEvent_createdAt_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "AuditEvent_createdAt_idx" ON public."AuditEvent" USING btree ("createdAt");


--
-- Name: AuditEvent_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "AuditEvent_tenantId_idx" ON public."AuditEvent" USING btree ("tenantId");


--
-- Name: ClientProfile_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "ClientProfile_tenantId_idx" ON public."ClientProfile" USING btree ("tenantId");


--
-- Name: Contact_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Contact_tenantId_idx" ON public."Contact" USING btree ("tenantId");


--
-- Name: ContentItem_tenantId_status_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "ContentItem_tenantId_status_idx" ON public."ContentItem" USING btree ("tenantId", status);


--
-- Name: FileAsset_storageKey_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "FileAsset_storageKey_key" ON public."FileAsset" USING btree ("storageKey");


--
-- Name: FileAsset_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "FileAsset_tenantId_idx" ON public."FileAsset" USING btree ("tenantId");


--
-- Name: Invoice_number_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "Invoice_number_key" ON public."Invoice" USING btree (number);


--
-- Name: Invoice_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Invoice_tenantId_idx" ON public."Invoice" USING btree ("tenantId");


--
-- Name: Lead_tenantId_status_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Lead_tenantId_status_idx" ON public."Lead" USING btree ("tenantId", status);


--
-- Name: Membership_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Membership_tenantId_idx" ON public."Membership" USING btree ("tenantId");


--
-- Name: Membership_userId_tenantId_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "Membership_userId_tenantId_key" ON public."Membership" USING btree ("userId", "tenantId");


--
-- Name: Opportunity_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Opportunity_tenantId_idx" ON public."Opportunity" USING btree ("tenantId");


--
-- Name: PaymentRecord_providerEventId_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "PaymentRecord_providerEventId_key" ON public."PaymentRecord" USING btree ("providerEventId");


--
-- Name: Permission_action_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "Permission_action_key" ON public."Permission" USING btree (action);


--
-- Name: ProjectMember_projectId_userId_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "ProjectMember_projectId_userId_key" ON public."ProjectMember" USING btree ("projectId", "userId");


--
-- Name: Project_tenantId_status_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Project_tenantId_status_idx" ON public."Project" USING btree ("tenantId", status);


--
-- Name: Quote_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Quote_tenantId_idx" ON public."Quote" USING btree ("tenantId");


--
-- Name: Role_name_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "Role_name_key" ON public."Role" USING btree (name);


--
-- Name: ServiceRequest_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "ServiceRequest_tenantId_idx" ON public."ServiceRequest" USING btree ("tenantId");


--
-- Name: Subscription_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Subscription_tenantId_idx" ON public."Subscription" USING btree ("tenantId");


--
-- Name: SystemSetting_key_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "SystemSetting_key_key" ON public."SystemSetting" USING btree (key);


--
-- Name: TenantSetting_tenantId_key_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "TenantSetting_tenantId_key_key" ON public."TenantSetting" USING btree ("tenantId", key);


--
-- Name: Tenant_slug_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "Tenant_slug_key" ON public."Tenant" USING btree (slug);


--
-- Name: Ticket_tenantId_status_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Ticket_tenantId_status_idx" ON public."Ticket" USING btree ("tenantId", status);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: zooma
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: Website_tenantId_idx; Type: INDEX; Schema: public; Owner: zooma
--

CREATE INDEX "Website_tenantId_idx" ON public."Website" USING btree ("tenantId");


--
-- Name: ApprovalDecision ApprovalDecision_requestId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ApprovalDecision"
    ADD CONSTRAINT "ApprovalDecision_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public."ApprovalRequest"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ApprovalRequest ApprovalRequest_contentItemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ApprovalRequest"
    ADD CONSTRAINT "ApprovalRequest_contentItemId_fkey" FOREIGN KEY ("contentItemId") REFERENCES public."ContentItem"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ApprovalRequest ApprovalRequest_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ApprovalRequest"
    ADD CONSTRAINT "ApprovalRequest_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AuditEvent AuditEvent_actorUserId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."AuditEvent"
    ADD CONSTRAINT "AuditEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AuditEvent AuditEvent_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."AuditEvent"
    ADD CONSTRAINT "AuditEvent_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ClientProfile ClientProfile_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ClientProfile"
    ADD CONSTRAINT "ClientProfile_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Contact Contact_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Contact"
    ADD CONSTRAINT "Contact_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ContentItem ContentItem_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ContentItem"
    ADD CONSTRAINT "ContentItem_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ContentRevision ContentRevision_contentItemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ContentRevision"
    ADD CONSTRAINT "ContentRevision_contentItemId_fkey" FOREIGN KEY ("contentItemId") REFERENCES public."ContentItem"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: FileAsset FileAsset_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."FileAsset"
    ADD CONSTRAINT "FileAsset_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: FollowUp FollowUp_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: InvoiceItem InvoiceItem_invoiceId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."InvoiceItem"
    ADD CONSTRAINT "InvoiceItem_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES public."Invoice"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Invoice Invoice_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Invoice"
    ADD CONSTRAINT "Invoice_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: LeadAssignment LeadAssignment_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."LeadAssignment"
    ADD CONSTRAINT "LeadAssignment_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Lead Lead_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: MagicLinkToken MagicLinkToken_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MagicLinkToken"
    ADD CONSTRAINT "MagicLinkToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: MembershipRole MembershipRole_membershipId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MembershipRole"
    ADD CONSTRAINT "MembershipRole_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES public."Membership"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: MembershipRole MembershipRole_roleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MembershipRole"
    ADD CONSTRAINT "MembershipRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public."Role"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Membership Membership_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Membership"
    ADD CONSTRAINT "Membership_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Membership Membership_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Membership"
    ADD CONSTRAINT "Membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: MfaCredential MfaCredential_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."MfaCredential"
    ADD CONSTRAINT "MfaCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Opportunity Opportunity_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Opportunity"
    ADD CONSTRAINT "Opportunity_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: PaymentRecord PaymentRecord_invoiceId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."PaymentRecord"
    ADD CONSTRAINT "PaymentRecord_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES public."Invoice"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ProjectMember ProjectMember_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ProjectMember"
    ADD CONSTRAINT "ProjectMember_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Project Project_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: QuoteItem QuoteItem_quoteId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."QuoteItem"
    ADD CONSTRAINT "QuoteItem_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES public."Quote"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Quote Quote_opportunityId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Quote"
    ADD CONSTRAINT "Quote_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES public."Opportunity"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Quote Quote_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Quote"
    ADD CONSTRAINT "Quote_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: RecoveryCode RecoveryCode_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."RecoveryCode"
    ADD CONSTRAINT "RecoveryCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RolePermission RolePermission_permissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."RolePermission"
    ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES public."Permission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RolePermission RolePermission_roleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."RolePermission"
    ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public."Role"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ServiceRequest ServiceRequest_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."ServiceRequest"
    ADD CONSTRAINT "ServiceRequest_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Session Session_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Session"
    ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Subscription Subscription_planId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES public."Plan"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Subscription Subscription_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Task Task_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: TenantSetting TenantSetting_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."TenantSetting"
    ADD CONSTRAINT "TenantSetting_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: TicketAssignment TicketAssignment_ticketId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."TicketAssignment"
    ADD CONSTRAINT "TicketAssignment_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES public."Ticket"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: TicketMessage TicketMessage_ticketId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."TicketMessage"
    ADD CONSTRAINT "TicketMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES public."Ticket"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Ticket Ticket_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Ticket"
    ADD CONSTRAINT "Ticket_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: WebsiteDeployment WebsiteDeployment_websiteId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."WebsiteDeployment"
    ADD CONSTRAINT "WebsiteDeployment_websiteId_fkey" FOREIGN KEY ("websiteId") REFERENCES public."Website"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Website Website_tenantId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: zooma
--

ALTER TABLE ONLY public."Website"
    ADD CONSTRAINT "Website_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES public."Tenant"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict vdFLWxpK6bwoPqh72tk7pU6GCKYeXsPNZdfDlZgagsIEC1wL5PPietyChLv0dPj

