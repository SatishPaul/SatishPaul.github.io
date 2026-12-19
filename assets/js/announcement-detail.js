(function () {
  "use strict";
  const params = new URLSearchParams(location.search);
  const content = document.getElementById("announcement-content");
  const perspectives = {
    "Tax": "Could this help a tax team manage its source documents, tax data, access, or review process? Identify the specific step and the professional who would approve the result.",
    "Audit": "Could this change how an audit team obtains evidence or evaluates a control? Define the evidence needed and whether it is sufficient for the engagement.",
    "Advisory": "Could this affect a client's operating model, risks, or transformation roadmap? Establish the business problem, dependencies, and a measurable outcome before recommending a pilot.",
    "IT Consulting": "What changes would implementation require in the client's architecture, identity, integration, and operations? Check deployment prerequisites and ownership before proposing a solution."
  };
  const considerations = {
    "Azure": "For Azure, examine the workload, deployment region, access model, cost, and integration with existing systems.",
    "Modern Work": "For collaboration workloads, examine permissions, information sharing, retention, and the users' existing processes.",
    "Business Process": "For business applications and automation, examine system-of-record boundaries, connector licensing, approvals, and exception handling.",
    "Security": "For security scenarios, examine identity, least privilege, monitoring, evidence retention, and incident-response ownership.",
    "Fabric": "For analytics, examine source-data quality, lineage, access controls, capacity, and how results will be validated.",
    "Other": "Confirm the relevant product, availability, prerequisites, and limitations in the original Microsoft source."
  };
  const workflows = {
    "databricks-gateway": ["Approved serverless workload", "NCC and delegated gateway subnet", "Client network and database", "Identity check and reviewed results"],
    "perimeter-service-tags": ["Approved service request", "Perimeter inbound tag rule", "Resource identity and authorization", "Access logs and security review"],
    "sql-replication-lag": ["Primary database metric", "Replica-specific monitoring", "Alert and operator investigation", "Separate recovery test"],
    "postgres-autogrow": ["Database storage and WAL signals", "Capacity alerts and eligible autogrow", "Operator investigation", "Budget and recovery review"],
    "foundry-copilot-plugin": ["Approved scenario and template", "Hosted-agent configuration", "Local inspection with test data", "Deployment approval and monitoring"],
    "document-content-updates": ["Approved sample document", "Selected model and version", "Extracted fields and source references", "Reviewer correction and approved handoff"],
    "office-js-endpoint": ["Add-in inventory", "Test build and new Office.js endpoint", "Host, command and security-policy tests", "Approved staged release"],
    "azure-storage": ["Approved storage-task scope", "MockRun assignment", "Simulated operations report", "Owner review before any real run"],
    "cloud-hsm-audit": ["Supported HSM management action", "HsmOperations signed audit batch", "Restricted storage and Log Analytics", "Independent review and verification"],
    "agent-least-privilege": ["Owned agent identity", "Scoped source and tool permissions", "Downstream authorization checks", "Action logs and independent review"],
    "copilot-finance": ["Approved finance sources", "Eligible Copilot capability", "Draft comparison or analysis", "Accountant verification and approval"],
    "fabric-monitor": ["Dataverse source tables", "Low-latency Link to Fabric", "Preview monitoring dashboard", "Separate reconciliation and data-owner decision"],
    "pages-auth": ["Site and sign-in inventory", "Admin governance setting", "Maker-configured identity provider", "Sign-in and data-access tests"],
    "project-operations": ["Project, contract and task", "Field Service work order", "Recorded labor and materials", "Project financial review and billing"],
    "erp-copilot": ["Authorized ERP user and entity", "Supported Copilot ERP tools", "Draft answer and source records", "Human verification and governed action"],
    "pages-insights": ["Power Pages test request", "Selected server telemetry", "Application Insights investigation", "Operator review and remediation"],
    "expense-agent": ["Employee receipt", "Expense Agent extraction and report", "Employee and approver review", "Authorized finance posting"],
    "power-pages-refresh": ["External Dataverse update", "Change tracking and cache invalidation", "Next Power Pages request", "User sees permitted updated status"]
  };
  // Volume, minutes saved per item, hourly rate, and the annual activity being modeled.
  const valueModels = {
    "databricks-gateway": [120, 15, 100, "approved deployments"],
    "perimeter-service-tags": [60, 5, 100, "rule reviews"],
    "sql-replication-lag": [100, 6, 100, "monitoring checks"],
    "postgres-autogrow": [24, 10, 100, "capacity checks"],
    "foundry-copilot-plugin": [12, 120, 100, "prototypes"],
    "document-content-updates": [1200, 2, 80, "documents"],
    "office-js-endpoint": [30, 20, 100, "add-in deployments"],
    "azure-storage": [24, 20, 100, "storage change reviews"],
    "cloud-hsm-audit": [4, 180, 125, "control reviews"],
    "agent-least-privilege": [80, 15, 100, "agent access reviews"],
    "copilot-finance": [24, 30, 100, "reconciliation packages"],
    "fabric-monitor": [200, 12, 90, "sync investigations"],
    "pages-auth": [80, 10, 90, "portal reviews"],
    "project-operations": [4600, 10, 80, "consultant workweeks"],
    "erp-copilot": [1000, 2, 90, "procurement inquiries"],
    "pages-insights": [60, 15, 100, "portal incidents"],
    "expense-agent": [2400, 3, 60, "expense reports"],
    "power-pages-refresh": [300, 4, 85, "avoided status inquiries"]
  };
  const pilotDecisions = {
    "databricks-gateway": "Record the approved destination, observed route, successful authorized connection and failed unauthorized attempt. Compare the result against the network connectivity configuration's rule precedence, including any private or service endpoint that takes priority. The network owner should sign off before expansion and retain a rollback route. Storage traffic is not a gateway-forcing test.",
    "perimeter-service-tags": "Keep the proposed access rule, its resource scope and the results of allowed and denied requests. Have the security owner check resource-specific support and review identity permissions separately: a service tag does not identify a single tenant. Stop the pilot if the approved access path cannot be distinguished from unwanted access.",
    "sql-replication-lag": "Capture timestamped lag observations for each replica, the alert configuration and a sample response. Compare the signal with existing monitoring and document what the metric does and does not establish. A separate restore or failover exercise is needed to evaluate recovery; do not infer a recovery-time commitment from a lag reading.",
    "postgres-autogrow": "Save baseline allocated and used storage, alert thresholds, growth events and estimated cost at a larger size. Run a controlled test only on an approved nonproduction database and record the team's response. The database owner should approve capacity and recovery plans, including separate WAL monitoring and the fact that allocated storage cannot be reduced.",
    "foundry-copilot-plugin": "Retain the template and configuration revision, permitted test inputs, local results and developer security review. Record accessible tools and resources and compare access with the approved scenario. A scaffold is not production approval: require deployment, identity, data-handling and operational reviews before promotion.",
    "document-content-updates": "Create a blinded sample covering clear, poor-quality and exceptional documents. For each relevant field, retain its source location, extracted value, reviewer-corrected value and error category. Report field-level accuracy, review time and unsupported cases rather than only an average; an accountable professional must approve downstream use.",
    "office-js-endpoint": "Inventory each tested add-in, host, client version and network policy; retain the build revision and evidence that initialization and commands work. Include dependencies, Content Security Policy and Trusted Types checks where applicable. Approve staged rollout only after the actual supported client matrix passes and a rollback build is available.",
    "azure-storage": "Retain the task definition, scope, simulation timestamp and exported MockRun CSV. Compare proposed matches with a manually checked sample, including objects that should be excluded, and obtain the data owner's approval. MockRun is not the production change or a restore test; estimate scan charges and rehearse recovery separately before any live assignment.",
    "cloud-hsm-audit": "Keep HSM action timestamps, resulting audit records, storage location and verification results together with any gaps or failed ingestion. An independent reviewer should compare sample management actions against records and confirm evidence access and retention. Signed logs do not establish complete coverage of every workload or constitute an audit opinion.",
    "agent-least-privilege": "For each agent and tool, preserve the identity, approved business purpose, granted permissions and owner. Exercise permitted and denied operations with test data, including downstream access, and record how permissions will be removed. Resolve unexplained access before production; this is a design-control exercise, not a released product feature.",
    "copilot-finance": "Choose a closed period with an approved source-of-truth reconciliation and retain the generated draft, source references and accountant corrections. Compare end-to-end preparation time and material discrepancies with the existing process. The accountant, not the assistant, signs off the numbers; verify licensing and eligible capabilities before extending the pilot.",
    "fabric-monitor": "Keep observations with table names and timestamps, plus the outcome of an independently reconciled sample. Record stale or missing signals and the data owner's response. Treat row counts as estimates and daily snapshots as checkpoints, not a complete transaction history; preview status requires an explicit production-risk decision.",
    "pages-auth": "Document the site inventory, existing provider settings and an approved test matrix for anonymous, authorized and unauthorized users. Record outcomes before and after the governance change and preserve an administrator recovery path. Review any impact on anonymous access before enforcement; protocol, provider and local authentication controls have preview limitations.",
    "project-operations": "Trace one test work order from project and contract through time, materials and resulting financial records. Reconcile amounts to the approved rate and invoice process, and record missing or duplicated entries. Confirm ownership of corrections before live billing: project-linked work orders follow Project Operations financial flow rather than native Field Service invoicing.",
    "erp-copilot": "Use a read-only role and a small set of approved questions with known answers. Retain the questions, user role, entity, source records, response and reviewer corrections; include a denied-access case. Compare answer quality and review time with the existing workflow, and do not enable consequential actions merely because a preview response appears plausible.",
    "pages-insights": "Record the test request, portal settings, resulting telemetry and the operator's investigation timeline. Check whether logs contain enough information to diagnose the selected failure, without adding client data unnecessarily. Verify retention and access, review the connection-string authentication requirement, and treat the preview as an evaluation rather than established production coverage.",
    "expense-agent": "Use representative receipts with known totals and a documented expense policy. Keep each receipt, extracted fields, employee corrections, approval decision and final posting reference together; compare end-to-end time and error categories with the current process. Exceptions and approver review remain part of the measurement.",
    "power-pages-refresh": "Capture the time of each permitted source update and the time the correct value appears on the next portal request. Repeat with representative records and users, including an access-denied case; log outliers and cache conditions. Agree a service-specific freshness target rather than assuming near-real-time means instantaneous or bypasses authorization."
  };
  const guides = {
    "databricks-gateway": {
      reported: "Microsoft's Azure Updates feed announced general availability on December 18, 2026. A private network gateway connects Azure Databricks serverless compute to resources in a customer's virtual network and connected networks. Microsoft Learn states that the Premium plan is required and billing began December 1, 2026.",
      scenario: "A consulting team could route serverless analytics requests to an approved client-hosted database through a delegated subnet and a connected private network, subject to the client's network and identity controls. Test a representative read-only workload before expanding access.",
      video: {
        heading: "Watch an independent technical walkthrough",
        url: "https://www.youtube.com/watch?v=xr2O7nJJl24",
        label: "Watch Network Technician's gateway training",
        description: "This third-party recording explains the gateway, routing precedence and a proposed Terraform lab. It is not our recording, and we have not verified it as a live Azure portal demonstration. Validate its instructions against current Microsoft documentation."
      },
      deepDive: [
        {
          title: "Worked example: private access to an engagement database",
          intro: "Illustrative design: a consulting team's serverless notebook needs read-only access to engagement-db.example.internal over a client's connected network. The database, hostname and access decisions are fictional; no deployment is implied.",
          points: [
            "The application owner identifies the approved database and operation, and the network owner records its DNS name, routes, port and firewall path. The data owner grants a dedicated identity read access only to approved test data.",
            "An administrator creates a gateway in an eligible network connectivity configuration (NCC), delegates a dedicated subnet to Microsoft.Databricks/workspaces, and attaches the NCC to the intended workspace. In SPECIFIC_DESTINATIONS mode, list the approved database name and test its resolution from the configured resolver.",
            "Run one permitted query and compare its result with a known test record. Separately test an unapproved destination and an identity without database permission. Document what the egress policy actually blocks; routing through a gateway alone is not a denial policy.",
            "Inspect network and database logs for the expected path and identity. Retain the configuration, test times, results and approvals; repeat after changes to routing, DNS or the set of connected networks."
          ]
        },
        {
          title: "Architecture and failure paths",
          intro: "The gateway is a managed network path, not an access-control replacement. Its subnet can reach resources in the VNet and networks connected transitively, so the reachable estate needs explicit review.",
          points: [
            "A private endpoint rule has priority over the gateway, followed by service endpoints. Azure Storage traffic cannot be forced through the gateway; for private Blob and Data Lake access use the documented private-endpoint rules for the relevant subresources.",
            "SPECIFIC_DESTINATIONS routes listed DNS names and matching subdomains through the gateway; unmatched traffic follows existing routing. ALL_TRAFFIC affects remaining egress subject to higher-priority paths and configured egress controls. Choose deliberately, not as a substitute for testing firewall and policy behavior.",
            "If the query fails, investigate DNS resolution, subnet delegation, connected-network routes, firewall rules and database authorization separately. Capture the failure without exposing client records or credentials in logs.",
            "Confirm region, Premium plan, bandwidth tier, current limits and charges before rollout. Test performance and recovery using representative load; a successful connection does not establish a service-level guarantee."
          ]
        },
        {
          title: "Before you build: prerequisites and ownership",
          intro: "The following is a planning checklist, not proof that a particular subscription or client environment is ready. Microsoft documents the required configuration in the setup guide linked below.",
          points: [
            "The Databricks owner confirms a Premium-tier account, a workspace with serverless compute enabled, an eligible region and account-admin access. The Azure owner confirms authority to delegate the target subnet; production changes follow the client's approval process.",
            "The network team reserves a dedicated subnet of /28 or larger, not used by other resources, and delegates it to Microsoft.Databricks/workspaces. The subnet, NCC and workspaces must be in the same region; the VNet and workspace subscriptions must be in the same Microsoft Entra tenant.",
            "The DNS owner confirms that the intended private hostname resolves through Azure-provided DNS and the linked private DNS zone, or identifies a reachable custom resolver. The firewall owner documents the actual route, destination port and any network inspection requirement.",
            "The finance and platform owners agree a budget and cleanup owner. Gateway billing has begun; check the current price, selected bandwidth, network and compute charges, rather than treating the illustrative business-value estimate as a quote."
          ]
        },
        {
          title: "A concrete test case: what should go in and come out",
          intro: "Use a synthetic engagement ledger rather than client data. The numbers below are an invented acceptance fixture, not results from an actual deployment.",
          points: [
            "Input: a test database reachable at engagement-db.example.internal contains four approved synthetic ledger rows: 100, 200, 300 and 400. The read-only test identity is authorized for those rows; a second identity has no database access.",
            "Expected authorized result: the query returns a count of 4 and a total of 1,000. The client team independently verifies the result against the seed data and records the query time, workspace and approved destination without publishing credentials or real records.",
            "Expected denied result: the unauthorized identity cannot read the test table. Separately test a destination explicitly denied by the configured egress or downstream firewall policy. Record which control enforces the denial: listing a gateway destination alone does not prove that other destinations are blocked.",
            "Expected path: verify the approved database is actually reached through the intended gateway and network controls, using the evidence available in that environment. If another rule takes precedence or no reliable route evidence is available, mark the path unverified rather than treating a successful query as proof."
          ]
        },
        {
          title: "Implementation sequence for a controlled pilot",
          intro: "A scoped nonproduction pilot minimizes the blast radius. These steps summarize Microsoft's account-console path; follow the linked setup documentation for current details and approvals.",
          points: [
            "Inventory the NCC, workspace binding, private endpoint rules, existing egress policy and permitted destinations before changing anything. Record the current approved route and a rollback plan; do not assume attaching an NCC affects only one user or one notebook.",
            "In the Databricks account console, select Security, then Network connectivity configurations and the relevant NCC. Under Private network gateway, add a gateway referencing the delegated subnet. Start with SPECIFIC_DESTINATIONS for the approved private DNS name and the approved bandwidth tier.",
            "Use Azure-provided DNS unless the network design requires reachable custom resolvers. Wait for the provisioning operation to complete and the gateway to reach ESTABLISHED; confirm the intended NCC is attached to the correct workspace before testing.",
            "Run the approved read-only and denied test cases, then check the actual network and database evidence. Capture the route, policy version, configuration, owner and test outcome. Do not broaden to ALL_TRAFFIC or remove existing private endpoints without a separate impact review."
          ]
        },
        {
          title: "Operational handoff and rollback",
          intro: "A successful pilot still needs a named operator, cost owner and change window before production use.",
          points: [
            "Document the destination and subnet owners, resolver dependencies, approved firewall path, account-level NCC association and current configuration. Establish how the team detects failed queries, DNS problems, provisioning failures and unexpected charges.",
            "A CREATING gateway that remains stuck warrants checks of delegation and available subnet addresses; FAILED is terminal according to Microsoft, so correct the cause before creating a replacement. DNS failure, network timeout and database authorization failure require different owners and evidence.",
            "A subnet cannot be changed in place. Before deleting or replacing a gateway, identify every dependent workload and obtain the change owner's approval: deleting it interrupts dependent connectivity. Test the agreed replacement or prior approved path before cutover; do not assume another gateway provides automatic failover."
          ]
        },
        {
          title: "Pilot decision and evidence",
          intro: "Start with one nonproduction workspace and one synthetic dataset. Compare the existing connection approach with the gateway on operational effort, reachability, risk and total cost.",
          points: [
            "Agree pass criteria before testing: authorized queries succeed; unauthorized identities and destinations are handled by the intended controls; network and database logs identify the relevant test.",
            "Retain the network diagram, destination and resolver list, change approval, effective access review, allowed and denied test outcomes and an incident contact.",
            "If a required path is unsupported or private connectivity cannot be verified, stop the pilot and return to the approved existing path. Do not remove private endpoint rules merely because a gateway exists."
          ]
        }
      ],
      tables: [
        {
          title: "Routing decision: which path takes priority?",
          intro: "Read top to bottom. The first matching path determines routing; egress and destination authorization still need separate evaluation.",
          headers: ["Priority", "Path", "Example and implication"],
          rows: [
            ["1", "Private endpoint rule", "A matching private endpoint rule takes precedence, including in ALL_TRAFFIC mode."],
            ["2", "Azure service endpoint", "Matching service endpoint traffic takes this path. Azure Storage blob and dfs domains cannot be forced through the gateway."],
            ["3", "Private network gateway", "A listed private database in SPECIFIC_DESTINATIONS mode, or otherwise eligible remaining egress in ALL_TRAFFIC mode, follows the configured gateway path."],
            ["4", "Default serverless egress", "Unmatched traffic follows the existing default path, subject to the relevant egress policy."]
          ]
        },
        {
          title: "If the pilot fails: who checks what?",
          intro: "These examples help isolate the failure; they are not a replacement for the client's incident process.",
          headers: ["Symptom", "First investigation", "Owner and evidence"],
          rows: [
            ["Name does not resolve", "Check the linked private DNS zone or reachable custom resolver from the gateway subnet.", "DNS owner: hostname, timestamp and resolver result."],
            ["Name resolves but connection times out", "Check route, gateway and destination subnet NSGs, firewall and permitted port.", "Network owner: route and relevant firewall evidence."],
            ["Connection succeeds but query is denied", "Check database identity, grants and database-side firewall.", "Database owner: sanitized denial and approved grants."],
            ["Gateway is established but route is unexpected", "Check workspace-to-NCC binding, destination match, egress policy and higher-priority rules.", "Platform owner: binding and effective configuration."]
          ]
        }
      ],
      additionalSources: [
        ["Microsoft Learn: configure and troubleshoot the gateway", "https://learn.microsoft.com/en-us/azure/databricks/security/network/serverless-network-security/private-network-gateway/configure-private-network-gateway"],
        ["Microsoft Learn: serverless egress control", "https://learn.microsoft.com/en-us/azure/databricks/security/network/serverless-network-security/network-policies"]
      ],
      perspectives: {
        "Tax": "Assess whether an authorized analytics workload needs access to a private tax-data source; limit the database permissions independently of network reachability.",
        "Audit": "Evaluate documented network paths and test whether unauthorized destinations and identities are blocked; connectivity alone does not establish access control effectiveness.",
        "Advisory": "Compare the operating model, connectivity and ongoing cost against existing per-resource private endpoints.",
        "IT Consulting": "Design the delegated subnet, routing, DNS, firewall and network connectivity configuration; verify supported regions and account limits."
      },
      controls: ["Private endpoint rules and service endpoints take precedence. Azure Storage traffic cannot be forced through the gateway; use the documented private-endpoint rules for private Storage access.", "Choose explicit destinations where possible, enforce data permissions separately and inspect routing before production.", "Check Premium plan charges, regional availability and capacity limits; the gateway and delegated subnet must match the network connectivity configuration's region."],
      value: "Illustrative example: eliminating 15 minutes of manual connectivity checks on 120 approved deployments would release 30 hours. At $100 per hour, gross capacity value is $3,000, excluding gateway charges, configuration and support. This is a hypothesis, not a benchmark, cash saving or ROI.",
      steps: ["Map the source workload, private destination, DNS, permitted traffic and current operating cost.", "Configure a test gateway in an eligible region and test allowed and blocked destinations as well as storage traffic separately.", "Record routing evidence, data permissions and cost before approving production use."],
      documentation: "https://learn.microsoft.com/en-us/azure/databricks/security/network/serverless-network-security/private-network-gateway"
    },
    "perimeter-service-tags": {
      reported: "Microsoft's Azure Updates feed announced general availability on December 17, 2026 for service tags in network security perimeter inbound rules. A tag represents service IP prefixes maintained by Microsoft; supported resources and tags are limited.",
      scenario: "A cloud team could test a Power Platform service-tag inbound rule for an eligible resource in a nonproduction perimeter and compare observed traffic with the approved integration design before enforcing it.",
      deepDive: [
        {
          title: "Worked example: a controlled service integration",
          intro: "Illustrative scenario: a client permits an approved Power Platform integration to reach a test Azure AI Search resource associated with a network security perimeter. This is a proposed test, not proof that the service tag identifies the client's tenant.",
          points: [
            "Inventory the current access rule, resource association, calling workload, identity, expected operation and rollback owner. Confirm the resource and chosen service tag are supported in the current documentation.",
            "In the perimeter profile's inbound access rules, select Service Tag as the source type and select PowerPlatform or a narrower eligible regional tag where available. First validate in Transition mode, as recommended by Microsoft.",
            "Exercise a known authorized request and inspect perimeter access logs. Also test a caller with an unauthorized identity and confirm that the resource's own authentication and authorization reject it; network-level acceptance is not permission to read data.",
            "Review observed allowed and blocked traffic with the application and security owners, then approve an enforcement and rollback plan before removing any earlier rule. Re-test after the mode change."
          ]
        },
        {
          title: "Trust boundaries and exceptions",
          intro: "A service tag groups Microsoft-managed IP prefixes. Its scope can cover multiple service instances or multitenant workloads, so it is broader than an application, customer or identity.",
          points: [
            "Use the narrowest supported rule and maintain application authentication, resource roles and data authorization. If service-level trust is too broad, evaluate documented alternatives with the security owner.",
            "An absent tag in the portal may be unsupported. A rule that exists but does not work still requires checking source addresses, resource association and access logs; do not broaden access blindly.",
            "Azure Storage generally does not support service tags as inbound rules for this feature, apart from the documented Databricks exception. Verify the exact resource and scenario instead of extrapolating from a working test elsewhere.",
            "Record the perimeter, profile, tag, change approver, observed source and outcome, identity tests, enforcement time and rollback action. This evidence supports a review but does not certify tenant isolation."
          ]
        },
        {
          title: "Pilot measures",
          intro: "Compare the proposed rule with the current CIDR maintenance process without assuming either a security improvement or a time saving.",
          points: [
            "Measure time spent maintaining approved address rules and resolving legitimate connection failures; include transition testing and security review.",
            "Set a zero-tolerance criterion for unauthorized access in the agreed test cases. Any unexpected success or outage blocks enforcement until investigated.",
            "Schedule periodic review of supported tags, rule scope, application permissions and logs. A Microsoft-managed prefix list does not remove the client's responsibility for governance."
          ]
        }
      ],
      perspectives: {
        "Tax": "Check whether a tax application's upstream service needs the proposed network access and keep client data authorization separate.",
        "Audit": "Inspect rule approval, tested traffic and subsequent log review; a broad service tag is not proof of client-specific isolation.",
        "Advisory": "Assess whether simpler address maintenance justifies the trust and exposure model for each integration.",
        "IT Consulting": "Validate supported resources and tags, regional scope and transition-mode logs before enforcement."
      },
      controls: ["Service tags can include multiple service instances and multitenant workloads; a tag is not a tenant identity or a least-privilege substitute.", "Microsoft Learn says Azure Storage does not generally support service tags as inbound rules, with a documented Databricks exception; confirm target support.", "Use the narrowest applicable tag, test in transition mode and review perimeter logs before removing existing rules."],
      value: "Illustrative scenario: 60 firewall-rule maintenance reviews each year taking 5 minutes less would release 5 hours. At $100 per hour, gross capacity value is $500. This excludes testing, operations and platform costs and does not quantify security improvement or ROI.",
      steps: ["Identify an eligible perimeter resource, integration owner and minimum required source.", "Create a scoped test rule, verify allowed and denied connections and inspect logs.", "Review the trust boundary and obtain change approval before enforcing the rule."],
      documentation: "https://learn.microsoft.com/en-us/azure/private-link/configure-network-security-perimeter-service-tag"
    },
    "sql-replication-lag": {
      reported: "Microsoft's Azure Updates feed announced general availability on December 15, 2026 for viewing Azure SQL Database geo-replication lag in Azure Monitor. The replication_lag_seconds metric measures how far a secondary is behind and is available on the primary database.",
      scenario: "A team running a client-facing engagement database could monitor replication lag on the primary and investigate unusual increases against its documented recovery objectives. A displayed metric does not ensure a successful failover or establish that a specific report is current.",
      deepDive: [
        {
          title: "Worked example: monitor a reporting database",
          intro: "Illustrative scenario: an advisory application's primary database has a geo-secondary. Its owners agree a hypothetical alert investigation threshold of 120 seconds; this is a local policy example, not a Microsoft recommendation or a recovery guarantee.",
          points: [
            "Map the primary, secondary, expected replica relationship, business owner and recovery objective. On the primary database in Azure Monitor, select replication_lag_seconds and inspect the available replica dimensions and time aggregation.",
            "Compare a normal observation with an elevated period and record the time, secondary and selected aggregation. An alert at the agreed threshold should notify an accountable operator, who checks the replica and workload diagnostics before drawing conclusions.",
            "Test a missing-data condition and a sustained alert using a safe nonproduction process. A lack of metric samples must have an explicit response; it must not be interpreted as zero lag.",
            "Keep a separate recovery exercise: authorized staff test the documented failover process, measure recovery and validate data after recovery. A metric chart by itself is not a failover test."
          ]
        },
        {
          title: "Decision boundaries and evidence",
          intro: "Replication lag is an operational signal about a secondary. It is not a statement that every downstream report is current, or that a failover will meet the business's recovery objective.",
          points: [
            "Confirm which secondary each metric series represents and whether the aggregation hides short peaks. Keep the primary and secondary names and time zone with the captured chart or alert.",
            "A slow read on a secondary can have causes beyond the replication metric. Investigate workload, connectivity and relevant redo or replica diagnostics before changing thresholds.",
            "Retain alert configuration, routing, sample observations, incident response and independently observed recovery-test results. Protect monitoring data according to client policy.",
            "Review the threshold with the business owner and update it when the workload or objectives change; the 120-second example is not a universal acceptable value."
          ]
        }
      ],
      perspectives: {
        "Tax": "Check business continuity expectations for filing-period systems and communicate any unresolved data-freshness risk.",
        "Audit": "Review alert configuration, investigation records and recovery-test evidence; distinguish reported lag from verified recovery capability.",
        "Advisory": "Compare observed replication behavior with business recovery objectives and identify process owners for exceptions.",
        "IT Consulting": "Configure metric views and alerts on the primary, segment by replica and test escalation and failover separately."
      },
      controls: ["This metric is available on the primary database; validate the secondary dimensions and monitor for missing data.", "Replication lag does not guarantee recovery point or failover completion; perform separate recovery tests and investigate redo lag where relevant.", "Define alert thresholds from the client's requirements rather than assuming a universal acceptable value."],
      value: "Illustrative example: 100 checks annually taking 6 minutes less would release 10 hours. At $100 per hour, gross capacity value is $1,000, excluding monitoring, operations and incident costs; it is not avoided-loss value or ROI.",
      steps: ["Document primary and secondary resources, recovery objectives and current monitoring.", "Inspect the metric on the primary and compare a representative alert with other replica diagnostics.", "Test ownership, escalation and recovery procedures before depending on the monitoring view."],
      documentation: "https://learn.microsoft.com/en-us/azure/azure-sql/database/monitoring-sql-database-azure-monitor-reference"
    },
    "postgres-autogrow": {
      reported: "Microsoft's Azure Updates feed announced general availability on December 14, 2026 for storage autogrow with Premium SSD v2 on Azure Database for PostgreSQL. Microsoft Learn confirms support for this tier and notes that allocated storage can increase but cannot be scaled down.",
      scenario: "For an engagement portal with variable database growth, an IT team could evaluate autogrow on an eligible test server alongside capacity alerts and a budget. A separate response plan remains necessary for write-ahead-log growth and other capacity risks.",
      deepDive: [
        {
          title: "Worked example: seasonal portal growth",
          intro: "Illustrative scenario: an engagement portal uses a 128 GiB test server and grows during a filing season. The team wants an early capacity warning and a tested response, not an assumption that automatic growth prevents every outage.",
          points: [
            "Record allocated capacity, used storage, growth rate, WAL usage, performance and cost. Confirm Premium SSD v2, eligible compute and region, backup status and the owner's budget before making changes.",
            "For an eligible existing server, Microsoft's configuration guidance places Storage autogrow under Compute + storage. An authorized administrator enables it in nonproduction and confirms the setting and alerts after the change.",
            "Agree a safe test with the service owner; use synthetic data and monitor capacity and billing. Compare actual behavior with current tier-specific documentation rather than assuming Premium SSD and SSD v2 scale in the same increments.",
            "Simulate an alert or missing telemetry without filling a production disk. The operator checks growth rate, WAL and application behavior and follows the incident playbook if the expected capacity increase does not occur."
          ]
        },
        {
          title: "Controls, costs and recovery",
          intro: "Autogrow buys operational headroom; it does not shrink allocated storage later, remove all storage limits or replace backups.",
          points: [
            "Allocated storage can grow but cannot be scaled down. Review budget and set cost alerts, forecast growth and define who can approve an increase or migration.",
            "Monitor WAL usage separately: Microsoft notes high WAL usage does not itself trigger autogrow. A full or growing WAL needs its own diagnosis and response.",
            "Premium SSD v2 has its own compute, backup and migration limitations. Review the current region and recovery documentation, and test restore and availability plans rather than copying the behavior of another disk tier.",
            "Retain the server configuration, baseline, test results, alert routing, cost assumptions and recovery evidence. Review service limits and ongoing charges after the pilot."
          ]
        }
      ],
      perspectives: {
        "Tax": "Assess growth and business-continuity needs for tax applications during seasonal peaks, without assuming automatic scaling eliminates outages.",
        "Audit": "Review capacity alerts, approval, budget oversight and evidence of recovery testing for the application.",
        "Advisory": "Model how variable data volumes affect operating costs and support responsibilities.",
        "IT Consulting": "Verify tier and region eligibility, storage limits and alerts, test growth safely, and investigate WAL usage separately."
      },
      controls: ["Allocated storage cannot be scaled down; review budget and maximum capacity before enabling growth.", "The PostgreSQL storage documentation notes that high WAL usage does not trigger autogrow; monitor and remediate it separately.", "Confirm current SSD v2-specific behavior and available regions; do not assume tier-specific thresholds or downtime characteristics from a different disk type."],
      value: "Illustrative scenario: 24 capacity checks per year taking 10 minutes less would release 4 hours. At $100 per hour, gross capacity value is $400, excluding storage growth charges, setup and support. This is not a claim that outages are prevented or an ROI estimate.",
      steps: ["Baseline storage, WAL growth, alert thresholds and cost for a representative nonproduction server.", "Enable the supported setting and validate alerting and response procedures using a safe capacity test.", "Review ongoing storage charges and growth trends before broader use."],
      documentation: "https://learn.microsoft.com/en-us/azure/postgresql/compute-storage/concepts-storage-premium-ssd-v2"
    },
    "foundry-copilot-plugin": {
      reported: "Microsoft announced the Microsoft Foundry plugin generally available in the GitHub Copilot app on December 14, 2026. The scenario gallery requires version 1.0.18 or later. Support for prompt agents using the Microsoft Copilot harness is identified separately as public preview.",
      scenario: "A consulting developer could customize a template for an internal helpdesk assistant, review the generated instructions and build a hosted agent against approved test data. The hosted agent can be inspected locally before deployment; prompt-agent testing follows a different path.",
      deepDive: [
        {
          title: "Worked example: an internal support agent",
          intro: "Illustrative design: an IT consulting team evaluates a hosted assistant that answers questions from a synthetic internal support guide. The assistant does not open tickets or access real client content in this pilot.",
          points: [
            "The owner defines the allowed source, intended users, prohibited actions and acceptance cases. Create test questions with known answers, including a request for information outside the permitted source.",
            "In the GitHub Copilot app, install the Microsoft Foundry plugin, connect an authorized Foundry project and choose Hosted agent. The scenario gallery requires plugin version 1.0.18 or later. Customize a helpdesk template, review its instructions and use it in chat.",
            "Review the generated code, model configuration and any attached tools before running it. Use Inspect Locally for the hosted agent; compare each answer with the test source and record incorrect, unsupported and access-denied responses.",
            "After owner and security review, a separately authorized deployment can be tested in the Foundry portal. Record the deployed version, project, permissions and evaluation results. The gallery template is a starting point, not a predeployed or approved solution."
          ]
        },
        {
          title: "Architecture and controls",
          intro: "The plugin and canvas help configure and test agents; the team remains responsible for model selection, data boundaries, deployment and operational ownership.",
          points: [
            "Hosted agents use the developer's code and runtime. Prompt agents using the Microsoft Copilot harness are a separate public-preview path: Microsoft's announcement says to save and deploy them before testing in the Foundry portal.",
            "For azd-managed prompt agents, tool and toolbox attachments are read-only in the plugin; make supported changes through the documented chat and deployment path. Do not assume hosted-agent local inspection applies to this agent type.",
            "Enforce source and action permissions in the underlying services, not only in instructions. Test cross-client access, unsupported answers and denied actions using synthetic data, and log decisions without retaining secrets.",
            "Keep preview terms, licensing, model usage and ongoing monitoring in the business case. An agent draft is not independent evidence or a substitute for human approval."
          ]
        },
        {
          title: "Pilot acceptance",
          intro: "Evaluate the complete workflow, not merely whether a template builds successfully.",
          points: [
            "Measure setup time, answer quality, security-test failures and time spent reviewing or correcting results. Compare the same cases with the current manual process.",
            "Keep test cases, expected answers, agent version, access decisions, observed results and deployment approval. Escalate failed isolation tests before connecting customer data.",
            "Define an owner for incidents, version rollback, credential revocation and periodic reassessment before any production decision."
          ]
        }
      ],
      perspectives: {
        "Tax": "Use a template only as a starting point for an authorized tax-support workflow; validate access and professional review.",
        "Audit": "Examine test evidence, source permissions, deployment approval and traceability rather than treating an agent answer as audit evidence.",
        "Advisory": "Assess whether the proposed agent has an accountable owner, defined success criteria and an acceptable operating model.",
        "IT Consulting": "Confirm plugin version, Foundry project access, agent type, runtime and deployment prerequisites."
      },
      controls: ["The plugin is GA, but the Copilot-harness prompt-agent capability is preview. Verify feature and tenant eligibility separately.", "Templates are not predeployed solutions. Review generated instructions, tool permissions and data boundaries before use.", "Test with representative cases and record approval before deployment; do not expose client data without authorization."],
      value: "Illustrative scenario: 12 prototypes annually requiring 2 hours less setup each would release 24 hours. At $100 per hour, gross capacity value is $2,400. It excludes subscriptions, development, verification and deployment costs and is not ROI.",
      steps: ["Select a low-risk scenario and establish baseline setup and evaluation time.", "Install an eligible plugin version, choose the correct agent type and review the template and permissions.", "Test hosted agents locally or follow the documented prompt-agent deployment path; compare quality and total effort."],
      documentation: "https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/foundry-canvas"
    },
    "document-content-updates": {
      video: { url: "https://learn.microsoft.com/en-us/shows/multimodal-data-processing-with-azure-ai-content-understanding/azure-ai-content-understanding-how-to-get-started", label: "Watch Microsoft demonstrate Content Understanding", description: "Microsoft demonstrates defining fields, extracting content and building an analyzer. This earlier general demonstration does not show all the newer changes covered in this guide." },
      reported: "Microsoft's December 11, 2026 overview describes a unified Document Intelligence and Content Understanding experience. It identifies data-zone and global processing as generally available, while the unified prebuilt experience, Advanced Contextualization, CLI and new K-1 and Minnesota M1 analyzers are preview.",
      scenario: "A tax technology team could compare approved versions of a 1040 analyzer on synthetic sample forms, trace extracted fields back to source pages and document reviewer corrections. Processing location and deployment configuration need independent review; this is not automated tax advice.",
      deepDive: [
        {
          title: "Worked example: compare a synthetic tax document",
          intro: "Illustrative evaluation: the team compares a fictional Form 1040 containing a known $42,000 value across eligible analyzer versions. The value is test data, not a filing recommendation.",
          points: [
            "Choose a representative synthetic sample and create an answer key with the expected field, amount and page. Confirm the selected analyzer, API version, processing geography and preview terms before uploading anything.",
            "In the unified experience described by Microsoft, open the 1040 analyzer and compare eligible Document Intelligence and Content Understanding versions. Record the version and the proposed field value, page reference and confidence when available.",
            "If one result is $42,000 and another is $4,200, flag the $37,800 difference. A reviewer returns to the source page, records the correction and determines the right value; no result automatically determines tax treatment.",
            "Run additional samples including low-quality images, missing fields and unsupported variants. Compare field-level errors and review time, not just whether a file produces an answer."
          ]
        },
        {
          title: "Choose an approach and preserve evidence",
          intro: "The announcement distinguishes purpose-trained document models from generative analyzers. The existing production Document Intelligence APIs, endpoints, SDKs and billing are not automatically migrated by the unified experience.",
          points: [
            "For a standard structured form, assess the documented prebuilt model; for variable or unstructured content, assess whether an eligible Content Understanding analyzer better fits. Selection requires representative tests, cost and governance review.",
            "Record the original document reference, model and API version, proposed fields, source location, corrections, reviewer and decision. Retain the original separately from corrected output.",
            "A confidence score is a review signal, not proof of correctness. Missing scores, illegible fields and material discrepancies need an explicit manual route.",
            "Data-zone or global processing availability does not alone establish residency or legal compliance. Confirm the actual deployment option, terms, region, access and retention before using client data."
          ]
        },
        {
          title: "Preview and rollout gate",
          intro: "Microsoft identifies Advanced Contextualization, the unified prebuilt experience, the CLI and the new K-1 and Minnesota M1 analyzers as preview in this announcement.",
          points: [
            "Separate GA and preview test results, confirm current eligibility and prohibit production reliance where the applicable preview terms or client policy do not permit it.",
            "Measure extraction defects, manual corrections and end-to-end staff time, including exceptions; compare equivalent samples and identify where the models disagree.",
            "Approve an operational owner, fallback to manual processing and review thresholds before deployment. An estimated vendor benchmark is not evidence of accuracy on the firm's own documents."
          ]
        }
      ],
      perspectives: {
        "Tax": "Compare extracted form fields with source documents and retain qualified review of tax treatment and exceptions.",
        "Audit": "Evaluate source traceability, accuracy testing and reviewer evidence; model confidence alone does not establish reliable audit evidence.",
        "Advisory": "Map document volumes, exception handling and privacy requirements before proposing process changes.",
        "IT Consulting": "Assess analyzer versions, data-processing geography, APIs, access and costs; isolate preview features from production commitments."
      },
      controls: ["Do not describe the new K-1 or Minnesota M1 analyzers, Advanced Contextualization or unified prebuilt experience as GA; Microsoft identified them as preview.", "Data-zone availability is not by itself a complete data-residency or regulatory compliance determination; confirm configuration and terms.", "Compare field extraction with source documents and independently review material or low-confidence results."],
      value: "Illustrative scenario: 1,200 documents a year taking 2 minutes less including review would release 40 hours. At $80 per hour, gross capacity value is $3,200. This excludes analyzer, implementation and exception costs and is not an accuracy claim or ROI.",
      steps: ["Choose representative synthetic documents and establish manual processing and review baselines.", "Compare eligible analyzer versions and track field-level errors and corrections.", "Confirm processing location, costs and preview terms before any production decision."],
      documentation: "https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/choosing-right-ai-tool"
    },
    "office-js-endpoint": {
      reported: "Microsoft's December 10, 2026 announcement makes Office.js available through a new .microsoft CDN endpoint and asks developers to validate their add-ins. New Marketplace submissions will require the endpoint; Microsoft plans to require it for updates to existing add-ins in May 2027. Sovereign-cloud endpoints were to be announced separately.",
      scenario: "A firm that distributes an Excel workpaper add-in could test a nonproduction build against the new endpoint, verify command registration and review network and content-security policies before an approved release.",
      deepDive: [
        {
          title: "Worked example: migrate a workpaper add-in",
          intro: "Illustrative scenario: a firm maintains an Excel add-in that opens a review pane and runs a reconciliation command. The firm tests the endpoint change with a synthetic workbook before any client deployment.",
          points: [
            "Inventory all add-in pages, manifests, supported Office hosts and network restrictions. Record the old reference and dependencies, including Microsoft Ajax globals, ExecuteFunction commands and any restrictive content-security policy.",
            "In a test build, reference https://officeapis.public.onecdn.static.microsoft/1/office.js from the page head. Register each ExecuteFunction handler with Office.actions.associate and explicitly address any Microsoft Ajax dependency.",
            "Test activation, the task pane, commands and dialogs in each supported host. Check the relevant CSP, Trusted Types policy and network allowlist with the security owner; never relax policies broadly just to make a test pass.",
            "Run the reconciliation against a small sample with a known difference, verify the expected result and ensure the workbook is not modified unexpectedly. Record host versions, failures and the test build identifier."
          ]
        },
        {
          title: "Exceptions and release plan",
          intro: "The endpoint change is an engineering and distribution change. It does not by itself change the firm's workpaper review controls.",
          points: [
            "If a command stops responding, inspect handler registration and script loading before investigating the workbook logic. If the pane fails only on a managed device, compare CSP, Trusted Types and network policies.",
            "Maintain the current approved production build and a documented rollback. Schedule a staged rollout outside critical client deadlines and review the current Marketplace requirements before submission.",
            "Sovereign cloud requirements can differ; check current documentation for the target environment rather than assuming the public-cloud endpoint applies.",
            "Retain the dependency inventory, change approval, host-specific test results, network-policy decision and deployment version. A successful load does not prove that the calculation or client access is correct."
          ]
        }
      ],
      perspectives: {
        "Tax": "Inventory tax workpaper add-ins and schedule regression testing outside critical filing deadlines.",
        "Audit": "Review change approval, supported-client testing and evidence that workpaper controls still operate after the endpoint change.",
        "Advisory": "Assess deployment and support dependencies across the client's Office add-in portfolio.",
        "IT Consulting": "Test ExecuteFunction registration, Microsoft Ajax dependencies, Trusted Types, CSP and network policies on supported hosts."
      },
      controls: ["The new endpoint no longer automatically loads Microsoft Ajax; applications relying on it must manage or remove that dependency.", "ExecuteFunction handlers must be registered with Office.actions.associate; restrictive CSP and Trusted Types configurations require testing.", "Check the latest Marketplace deadlines and sovereign-cloud guidance before changing deployment; do not broaden network allowlists without review."],
      value: "Illustrative example: 30 add-in deployments with 20 fewer minutes of network coordination each would release 10 hours. At $100 per hour, gross capacity value is $1,000, excluding testing, remediation and ongoing costs. This is not ROI or a promised time reduction.",
      steps: ["Inventory add-ins, runtime dependencies, supported Office hosts and current network rules.", "Update a test build, register command handlers and exercise activation, commands and dialogs.", "Record test results and get change approval before deploying to users."],
      documentation: "https://learn.microsoft.com/en-us/office/dev/add-ins/develop/referencing-the-javascript-api-for-office-library-from-its-cdn"
    },
    "azure-storage": {
      video: { url: "https://learn.microsoft.com/en-us/shows/azure-friday/automating-data-management-tasks-with-azure-storage-actions", label: "Watch Microsoft demonstrate Storage Actions", description: "Azure Friday demonstrates composing and managing Storage Actions. This general product demonstration does not claim to show the newer MockRun feature." },
      reported: "Microsoft's December 9, 2026 Azure Storage overview covers multiple products at different stages. Blob Storage Turbo tier and Blob over RDMA are described as preview; user-bound user delegation SAS and Storage Actions Mock Run are described as generally available. Performance figures in the article are scenario-specific, not guarantees.",
      scenario: "An IT consulting team could evaluate a Storage Actions Mock Run on a representative, approved storage task before applying changes to engagement data. Review the proposed impact against the task definition and keep a separate recovery plan; a mock run is not a substitute for backup or authorization.",
      deepDive: [
        {
          title: "Worked example: inspect an archive task before execution",
          intro: "Illustrative scenario: a client plans a lifecycle task for a synthetic engagement archive. A mock run is used to inspect its scope; it does not change or delete blobs.",
          points: [
            "The records owner defines the approved container, prefix, age rule, exceptions and intended operation. Legal-hold and retention decisions are verified independently before a task is considered.",
            "Create a test assignment using the MockRun trigger and an approved report destination. For a test with 1,000 in-scope objects, suppose the report identifies 120 matches; compare the listed names and proposed operations with the expected sample and investigate unexpected matches.",
            "Review the CSV and summary with the owner, including the matched condition block and simulated operation. Correct the task and create another mock run if necessary; a completed mock run cannot simply be restarted.",
            "Only after review and change approval should an authorized operator consider a real run. Revalidate the target and data state because objects can change between simulation and execution."
          ]
        },
        {
          title: "Operational and control boundaries",
          intro: "A mock run scans the assignment scope and produces reports, but it does not prove that a later operation will be authorized, reversible or appropriate.",
          points: [
            "Unlike the limited condition preview, a mock run evaluates the full assignment scope. It incurs execution and scanned-object charges and standard storage API costs; the operations meter is not charged for simulated operations.",
            "Microsoft describes one active mock or real run per storage account. A mock can queue a real run or affect scheduled execution, so coordinate the test with operations.",
            "Protect report contents because blob paths may identify clients or projects. Retain the task definition, scope, report, approvals, exceptions and actual execution results under the client's policy.",
            "Keep backups and recovery procedures separate. A mock run is not a backup, a legal-hold decision or a guarantee that a real operation can be reversed."
          ]
        }
      ],
      perspectives: {
        "Tax": "Review how document retention and deletion policies affect tax records before changing storage data.",
        "Audit": "Inspect approved task definitions and retained dry-run evidence, and independently test whether actual execution matched the authorized scope.",
        "Advisory": "Compare lifecycle-management options and operational risks with the client's data-retention requirements and cost baseline.",
        "IT Consulting": "Evaluate feature-specific region, account, permission and cost prerequisites; test task impact and rollback in a controlled environment."
      },
      controls: ["Stages differ within this overview; do not assume all listed capabilities are generally available.", "Validate the selected storage task and its impact on representative objects, then obtain approval before execution.", "Confirm access boundaries, retention, recovery and pricing separately; performance results depend on workload and configuration."],
      value: "Illustrative example: 24 storage change reviews a year taking 20 minutes less each would release 8 hours. At $100 per hour, gross capacity value is $800 a year. This assumes verification time is included and excludes tool, storage, implementation and recovery costs; it is not ROI or a guarantee.",
      steps: ["Choose a low-risk task and document its intended target and existing review effort.", "Run the supported mock operation, inspect the output against known objects and resolve discrepancies.", "Only after approval, execute under change control and compare actual results with the preview."],
      documentation: "https://learn.microsoft.com/en-us/azure/storage-actions/storage-tasks/storage-task-mock-run"
    },
    "cloud-hsm-audit": {
      reported: "Microsoft's October 29, 2026 announcement says Azure Cloud HSM Hardware Audit Logging records supported HSM management events and provides signed binary audit data and verification materials. Events are delivered to Azure Monitor Log Analytics. Microsoft says the feature is rolling out across public regions and is automatically enabled for newly provisioned resources where available.",
      scenario: "For a client with an eligible Cloud HSM, a security team could investigate a privileged policy change using the readable management events and independently verify signed audit batches. An auditor would assess the scope, integrity, completeness and retention of evidence against the control being tested.",
      deepDive: [
        {
          title: "Worked example: review an administrative change",
          intro: "Illustrative audit procedure: an authorized administrator performs a supported test management operation on a nonproduction HSM; a separate reviewer checks the resulting evidence.",
          points: [
            "Before the action, record the test scope, approver, expected operation and time window. Configure an Azure Monitor diagnostic setting for HsmOperations with restricted storage and Log Analytics destinations.",
            "Allow for signed-batch publication and ingestion, then locate the corresponding event in CloudHsmHardwareOperationAuditLogs. Compare operation, actor and timing to the approved change; investigate a missing or unexpected event rather than treating absence as proof no action occurred.",
            "Preserve the signed batch and relevant verification materials and use the supported verification process. Events in a batch share a CorrelationId. A valid signature supports integrity and authenticity of that batch, not completeness of all system or application events.",
            "Record reviewer, conclusion, exception handling and evidence location. Compare retention and access settings to the agreed control period, and test who can alter diagnostic settings or read exported logs."
          ]
        },
        {
          title: "Operational boundaries",
          intro: "The following distinctions matter when turning device-originated records into audit evidence.",
          points: [
            "HsmOperations is the documented primary source for supported hardware management operations; HsmServiceOperations can supplement troubleshooting but is a separate category.",
            "Diagnostic settings control export destinations, even when hardware audit logging is enabled. Microsoft notes that settings do not backfill earlier logs and initial ingestion can take time; test delivery and alert on gaps.",
            "Separate HSM administration from log review where required, protect operational identifiers in exported records, and verify feature and region support for each resource. This is not a guarantee of regulatory compliance."
          ]
        }
      ],
      perspectives: {
        "Tax": "Protect access to tax-related encryption keys through separately governed administration and review relevant management events when investigating changes.",
        "Audit": "Evaluate signed evidence and the verification process alongside access, retention and completeness controls; a signature alone does not establish full control effectiveness.",
        "Advisory": "Map cryptographic-management responsibilities and evidence needs to the client's control framework.",
        "IT Consulting": "Verify regional availability and the behavior of new versus existing resources, then configure and test access to logs and verification materials."
      },
      controls: ["Verify which management operations are supported and whether the feature is available for the specific resource and region; do not assume coverage of every cryptographic or application event.", "Protect verification materials and log access, define retention and alerting, and periodically test signature verification and log delivery.", "Separate HSM administration, monitoring and independent review as required by the client's control design."],
      value: "Illustrative scenario: four annual control reviews taking 3 hours less each would release 12 hours. At $125 per hour, gross capacity value is $1,500. It assumes the same evidence quality and excludes HSM, logging, implementation and review costs; it is neither an audit opinion nor ROI.",
      steps: ["Identify an eligible HSM, the events required by the control and who owns evidence review.", "Test log delivery and independently validate a signed batch; compare events with a controlled administrative action.", "Set retention and access controls and investigate any gaps before relying on the evidence."],
      documentation: "https://learn.microsoft.com/en-us/azure/cloud-hsm/tutorial-hsm-operation-audit-logs"
    },
    "agent-least-privilege": {
      reported: "Microsoft's July 16, 2026 security article is design guidance, not a feature-release announcement. It recommends a dedicated agent principal, task-scoped roles, controlled tool access and end-to-end auditability, with short-lived elevated entitlements where needed.",
      scenario: "A firm building an engagement research assistant could give it read access only to approved client sources and a separate draft-only ticket action. A higher-impact write would require a distinct authorization and human review, enforced by the downstream service rather than by prompting alone.",
      deepDive: [
        {
          title: "Worked example: client-scoped research assistant",
          intro: "Illustrative design: an assistant may read an approved Client A test collection and create a draft support ticket. It may not read Client B, send messages, delete records or change permissions.",
          points: [
            "Register a lifecycle-managed agent identity with a human owner and document the intended data, action and resource boundaries. Determine whether each downstream operation uses the agent's identity, delegated user authority or both.",
            "Grant the smallest supported read scope for Client A and a distinct draft-only action where the destination enforces it. Remove unrelated tools from the exposed tool set; require a separate authorization for any higher-impact write.",
            "Run four tests: allowed Client A read, denied Client B read, allowed draft creation and denied deletion. Inspect the downstream service decision as well as the assistant's response.",
            "Capture acting identity, authorization context, tool, resource, action, result and correlation identifier without recording client secrets. A reviewer investigates any denied action that succeeds or any missing attribution."
          ]
        },
        {
          title: "Lifecycle, combined access and incident response",
          intro: "This Microsoft article provides security design guidance, not a product feature or a claim that one configuration automatically achieves least privilege.",
          points: [
            "Evaluate combinations of tools: read access in one system and a write or export tool in another can create an effective data path that neither permission reveals in isolation.",
            "Use time-limited elevation or approvals where supported, while maintaining a lifecycle-managed identity. Verify expiry and revocation at the downstream service; a prompt telling an agent not to act is not an authorization control.",
            "Define how to suspend the agent, revoke credentials or tokens, investigate active sessions, notify an owner and preserve logs. Test the shutdown process in nonproduction.",
            "Keep the access inventory, approvals, test results and periodic review decisions. Reassess whenever an agent gains a new source, tool or client scope."
          ]
        }
      ],
      perspectives: {
        "Tax": "Limit an assistant to authorized engagement records and prevent cross-client retrieval through enforced resource permissions.",
        "Audit": "Test effective permissions, tool calls, approval evidence and access revocation, including combinations of access across systems.",
        "Advisory": "Define agent ownership, permitted outcomes and escalation routes as part of the client's governance model.",
        "IT Consulting": "Enforce identity, role, resource and operation scopes at each tool; test time-limited elevation, logging and revocation."
      },
      controls: ["Separate read, draft, write, export and administrative permissions; explicitly approve higher-impact operations.", "Record identity, acting user where applicable, scope, action, timestamps and correlation identifiers; protect logs and sensitive outputs.", "Test access and revocation end to end, including downstream systems. Advice in this article is not a product configuration or compliance certification."],
      value: "Illustrative scenario: quarterly access reviews for 20 agents taking 15 minutes less each would release 20 hours annually. At $100 per hour the gross capacity value is $2,000. This assumes measured review efficiency and excludes design, engineering and monitoring costs; it does not estimate prevented incidents or ROI.",
      steps: ["Inventory agents, owners, tools, data scopes and existing permissions.", "Remove unnecessary access in a test environment and exercise both permitted and denied paths.", "Document approvals and logs, test emergency revocation, and schedule periodic access reviews."],
      documentation: "https://www.microsoft.com/en-us/security/blog/2026/07/16/least-privilege-for-ai-agents-identity-access-and-tool-binding/"
    },
    "copilot-finance": {
      reported: "Microsoft's October 29, 2026 announcement describes finance skills and partner plugins across Copilot, Excel and Cowork. It says accounting capabilities in Excel and Cowork are available in Frontier, while finance skills in Excel and the Finance and Capital Markets plugins in Cowork are generally available. Availability differs by capability; third-party integrations may require separate subscriptions or enablement.",
      scenario: "A finance advisory team could use an accounting capability to compare a trial balance to supporting schedules, identify differences and draft reconciling items. A qualified accountant would trace the figures to source records, investigate omissions and approve any proposed adjustment; a generated draft is not an authoritative journal entry.",
      video: { url: "https://aka.ms/Copilot-Cowork-Finance-Video", label: "Watch Microsoft's finance forecast demonstration", description: "Microsoft's announcement links a video of its finance team using Cowork for a forecast update. It does not show the fictional reconciliation below." },
      deepDive: [
        {
          title: "Worked example: a reviewed reconciliation",
          intro: "Illustrative example: a synthetic trial balance shows $100,000 in an account and the supporting schedule totals $97,500. The $2,500 difference requires investigation; it is not automatically a journal entry.",
          points: [
            "The finance owner supplies approved sample files and identifies period, entity, currency, account mapping and expected source totals. Confirm the specific accounting capability's Frontier eligibility and authorized access.",
            "Ask the available capability to compare the two sources and prepare reconciling items. A reviewer independently recalculates $100,000 minus $97,500 and checks that all relevant rows and periods were included.",
            "Trace the proposed explanation to source records. If a $2,500 item is missing from the schedule, determine whether it belongs there before correcting the schedule or drafting an adjustment; a plausible explanation is not proof.",
            "Retain the source versions, calculation, reviewer comments and approved conclusion. Any journal entry follows the organization's normal preparation, approval and posting workflow."
          ]
        },
        {
          title: "Data access and financial controls",
          intro: "Copilot can help produce an analysis or draft; the finance team is accountable for source completeness, judgment, access and approval.",
          points: [
            "Check the relevant Excel, Cowork or plugin capability and licensing separately. The announcement identifies accounting capabilities as Frontier and notes that third-party services can require their own subscription and administrator enablement.",
            "Test permissions using synthetic or approved content, including a user who should not see a restricted client workbook. Do not copy sensitive client data to an unapproved tool or external plugin.",
            "Inspect formulas, period alignment, mapping, currency and omitted records. Review corrections and material exceptions; no AI-generated narrative is a substitute for source evidence.",
            "Measure preparation plus review and rework, not only generation time. Compare error rates and evidence quality with the existing close process before estimating value."
          ]
        }
      ],
      perspectives: {
        "Tax": "Use a reviewed close package as a starting point for tax provisioning inputs, while separately validating jurisdiction, book-to-tax adjustments and source completeness.",
        "Audit": "Request source-linked reconciliation drafts for evaluation; determine independently whether evidence is complete, reliable and appropriate for the engagement.",
        "Advisory": "Compare actuals with plan and use reviewed variance explanations to support a client discussion of operating performance.",
        "IT Consulting": "Review tenant enablement, source permissions, sensitivity labels and plugin access before integrating finance data or extending the workflow."
      },
      controls: ["Verify each material figure and calculation against approved source data and retain reviewer sign-off; do not treat AI-generated commentary as evidence by itself.", "Check the specific capability's availability, license, Frontier eligibility and data permissions. Partner plugins can introduce additional commercial and administrative requirements.", "Keep approval and posting duties separate; test data access, restricted-client boundaries and prompt/output handling."],
      value: "Illustrative planning example: 24 monthly reconciliation packages per year, each requiring 30 minutes less preparation after review, would release 12 hours. At an assumed $100 per hour, gross capacity value is $1,200 per year. This is not a Microsoft benchmark, cash savings or ROI; it excludes licensing, validation, implementation and support. Measure actual end-to-end time and errors.",
      steps: ["Select a non-sensitive representative reconciliation and record baseline preparation and review times.", "Test available skills with approved sources, reperform key calculations and record defects and reviewer corrections.", "Compare total effort and evidence quality, then decide whether the workflow merits a larger rollout."],
      documentation: "https://support.microsoft.com/en-us/excel/copilot/copilot-in-excel-built-in-skills"
    },
    "fabric-monitor": {
      video: { url: "https://www.youtube.com/watch?v=gJiLSWLENgs", label: "Watch Microsoft's Link to Fabric setup demonstration", description: "Microsoft Power Platform demonstrates setting up Link to Fabric. This recording does not demonstrate the newer monitoring dashboard." },
      reported: "Microsoft's December 7, 2026 announcement introduces a public-preview Link to Fabric monitoring dashboard for low-latency sync connections. It shows table health and shortcut availability, errors, and seven days of daily health snapshots. Record counts are point-in-time estimates, not exact live totals.",
      scenario: "An advisory team reporting on engagement operations could use the dashboard to check whether selected Dataverse tables feeding Fabric appear delayed before distributing a report. A data owner would investigate any warning and verify the underlying source and refresh timing; the dashboard alone does not certify report accuracy.",
      deepDive: [
        {
          title: "Worked example: a late engagement dashboard",
          intro: "Illustrative scenario: a client sees yesterday's engagement data in a Fabric report. An IT consultant investigates a low-latency link before the advisory team presents the numbers.",
          points: [
            "In Power Apps, open Link data and select the supported Fabric link. Check table health, shortcut availability and any displayed errors; record the observation time and affected table.",
            "Compare the seven available daily checkpoints to see whether the unhealthy state recurs. A checkpoint is not a continuous record, so a healthy daily snapshot does not prove that the table was healthy all day.",
            "Investigate the actual error and compare the source and target using a separate reconciliation appropriate to the report. Record counts on the dashboard are estimates taken at a point in time; a difference alone does not establish a sync failure.",
            "The data owner determines whether the report can be used, needs an as-of warning or should be delayed. After corrective action, document what was changed and independently verify the data used in the report."
          ]
        },
        {
          title: "Pilot and evidence design",
          intro: "This initial release is a public preview limited to low-latency links. Validate eligibility and terms before relying on it.",
          points: [
            "Assign owners for Dataverse, the link, Fabric and the consuming report. Agree an escalation route for failed tables and shortcut errors.",
            "Keep incident evidence and material source-to-target controls outside the seven-day snapshot view when the client needs longer retention or audit-grade completeness.",
            "Programmatic access was described as planned, not a current capability in the announcement. Verify current documentation before designing an automated integration."
          ]
        }
      ],
      perspectives: {
        "Tax": "Check the health of relevant linked tables before using downstream operational data as a tax analysis input; independently reconcile material totals.",
        "Audit": "Use health snapshots as operational context, not a continuous audit trail or proof that every source record arrived.",
        "Advisory": "Identify stale feeds before a performance review and communicate the data-as-of time and unresolved limitations to stakeholders.",
        "IT Consulting": "Assign ownership for diagnosing failed tables and shortcut issues; compare checkpoints across days and document response procedures."
      },
      controls: ["The initial public preview supports low-latency links only; verify eligibility and current preview terms before use.", "A point-in-time count difference alone does not establish a sync failure. Daily snapshots are checkpoints, not all-day summaries.", "Use separate source-to-target controls, access checks and retention where audit-grade completeness or longer evidence history is required."],
      value: "Illustrative scenario: 200 sync investigations a year taking 12 minutes less each would release 40 hours. At $90 per hour the gross capacity value is $3,600 annually. It assumes verified time savings and excludes preview evaluation, operations and licensing or capacity costs; it is not ROI or a product guarantee.",
      steps: ["Document one low-latency link, accountable owners and existing incident-handling time.", "Compare dashboard signals with real source-to-target checks and investigate a representative delayed or failed table.", "Record resolution time and false alarms; evaluate whether preview limitations are acceptable before wider adoption."],
      documentation: "https://learn.microsoft.com/en-us/power-apps/maker/data-platform/fabric-link-monitoring-dashboard"
    },
    "pages-auth": {
      reported: "Microsoft announced public-preview Power Pages authentication governance controls on November 9, 2026. Administrators can allow or block individual supported protocols, selected OAuth providers and local authentication, with site targeting. The announcement says options are allowed by default until restricted.",
      scenario: "A firm operating several client portals could inventory their sign-in methods, then pilot restrictions on a nonproduction site. The administrator defines what makers may configure; site owners still configure an approved identity provider and test access with representative users.",
      deepDive: [
        {
          title: "Worked example: restrict a test portal",
          intro: "Illustrative scenario: a firm wants to stop local username-and-password sign-in on a nonproduction client portal after confirming an approved external identity provider works for its test users.",
          points: [
            "Inventory the portal, environment, site owner, configured sign-in methods and affected test accounts. Obtain a verified alternative and an administrator recovery path before changing the governance setting.",
            "In the Power Platform admin center, navigate to Manage, Power Pages, Settings and the authentication control. Select the environment and site targeting for the local-authentication option; review the affected-site list before applying.",
            "Test that a local account can no longer use the blocked method and that an authorized user can still sign in through the configured alternative. Confirm a user without the appropriate data permissions cannot read another client's records.",
            "If the alternative fails or an unexpected site is affected, follow the approved rollback and notify the site owner. Capture the setting, affected-site list, test identities, outcomes and change approval."
          ]
        },
        {
          title: "Understand the control hierarchy",
          intro: "Allowing an option makes it available for makers; it does not configure a provider or guarantee that users can access the right data.",
          points: [
            "External authentication is the parent for the listed protocol, provider and local-authentication controls. Blocking it also blocks anonymous visitors from static pages and can affect existing external users.",
            "The Microsoft OAuth provider control does not govern every Microsoft Entra identity configuration. An Entra identity provider using OpenID Connect, SAML or WS-Federation is governed by the relevant protocol setting.",
            "Microsoft identifies protocol, provider and local-authentication controls as preview. Confirm the current status and terms for the actual environment; blocking a live sign-in method can prevent users from signing in or registering.",
            "Authentication determines how a user signs in; table permissions, web roles, site visibility and conditional access need independent design and testing."
          ]
        }
      ],
      perspectives: {
        "Tax": "Inventory tax client portal sign-in methods and coordinate any change with engagement owners so filing-period access is not interrupted.",
        "Audit": "Review the approved identity options, site exceptions, change authorization and evidence of access testing; authentication configuration alone does not establish engagement-level authorization.",
        "Advisory": "Assess where divergent portal sign-in choices create operational complexity and define a governed exception process.",
        "IT Consulting": "Test protocol and provider restrictions, administrator roles, site targeting and recovery procedures in a controlled environment."
      },
      controls: ["Blocking an option already used by a live site can prevent users from signing in or registering. Confirm an alternative works, notify owners and plan rollback first.", "Allowing OpenID Connect permits makers to configure supported providers using it; it does not by itself restrict every provider or configure authentication.", "Verify preview terms, least-privilege administration, conditional access and portal data permissions separately."],
      value: "Illustrative scenario: four quarterly reviews of 20 portals take 10 minutes less each after standardization: 4 × 20 × 10 ÷ 60 = 13.3 hours annually. At $90 per hour, gross capacity value is about $1,200. This assumes actual review time falls, excludes change and support costs, and is not an estimate of avoided breaches or ROI.",
      steps: ["Inventory production sites, current methods, owners and affected users; identify a verified alternative and rollback plan.", "Trial a scoped restriction on a nonproduction portal and test all sign-in and recovery paths.", "Record approvals, impact and exceptions before applying any production change."],
      documentation: "https://learn.microsoft.com/en-us/power-pages/security/external-auth-control"
    },
    "project-operations": {
      reported: "Microsoft's December 4, 2026 Project Operations update describes several capabilities with different stages. Time Entry, Expense and Activity Approvals agents and change-order management are described as public preview; Project Operations and Field Service integration is described as generally available. Microsoft cautions that some other described features may not yet be released.",
      scenario: "A consulting firm could test a draft time-entry workflow on a small engagement, have staff correct and submit their own time, and compare the resulting records with project assignments before billing. Separately, a project manager could assess change-order preview functionality without assuming it is GA.",
      deepDive: [
        {
          title: "Worked example: project plus field work",
          intro: "Illustrative scenario: an IT consultancy plans a client rollout as project ENG-101 and sends a technician to configure equipment. The example focuses on the generally available Project Operations and Field Service integration, not the preview agents.",
          points: [
            "The project manager creates an approved project and commercial structure, assigns work and identifies the related project task. The service team creates or associates a Field Service work order as supported by its deployment.",
            "A technician records a synthetic four hours of labor and approved materials against the work order. The service lead checks completion and the project owner verifies that the activity is associated with the intended project and task.",
            "Review the resulting project actuals and the applicable financial flow before preparing a bill. Microsoft says native Field Service invoicing is suppressed for project-linked work orders; billing follows the applicable Project Operations process.",
            "Reconcile the approved work, project actuals and proposed invoice to the client agreement. Investigate duplicate time, a wrong project or missing material rather than assuming an integration proves billing accuracy."
          ]
        },
        {
          title: "Scope, architecture and review",
          intro: "Field Service manages work orders and execution; Project Operations manages the associated project financial structure. Optional Finance and Supply Chain Management integration supports additional downstream financial and inventory processes.",
          points: [
            "Map the deployment model, legal entity, projects, contracts, rate and approval setup, users and downstream invoicing responsibilities. Licensing and prerequisites depend on the scenario.",
            "Keep public-preview time-entry, expense, approval and change-order capabilities separate from the generally available integration. Verify the current status of each feature before a client commitment.",
            "Test work orders created from projects and those linked from Field Service, and check wrong-project, duplicate and rejected-approval cases with synthetic data.",
            "Retain the approved scope, work order, time and materials, project financial references, reviewer decision and billing evidence. A system link is not a substitute for an agreed commercial change order."
          ]
        }
      ],
      perspectives: {
        "Tax": "Review how engagement charges and expense classifications feed tax-sensitive invoicing and retain professional review of tax treatment.",
        "Audit": "Inspect who prepared, changed and approved time, expenses and scope changes; test billing evidence and segregation of duties.",
        "Advisory": "Compare staffing demand, actual effort and scope-change handling against a project's baseline before recommending operating-model changes.",
        "IT Consulting": "Validate product eligibility, preview features, roles, integrations, environments and downstream billing configurations for each scenario."
      },
      controls: ["Do not generalize one release stage to the whole announcement; verify each capability and region separately.", "Employees and approvers remain responsible for validating time, costs, client agreements and financial postings.", "Restrict client data by engagement, test integration boundaries and use representative exception cases before production."],
      value: "Illustrative example: 100 consultants saving 10 minutes each week across 46 working weeks would release about 767 hours annually. At $80 per hour the gross capacity value is about $61,333, using unrounded hours. It is not revenue or ROI; actual productive utilization, review effort, licenses and implementation costs must be measured.",
      steps: ["Choose a single project process and map who prepares, reviews, approves and bills the data.", "Baseline time and correction rates; run a small preview with synthetic or authorized sample data.", "Evaluate accuracy, approval evidence and total effort before scaling or making client commitments."],
      documentation: "https://learn.microsoft.com/en-us/dynamics365/field-service/project-operations-integration"
    },
    "erp-copilot": {
      reported: "Microsoft's December 10, 2026 announcement describes in-app Copilot chat in public preview for supported Dynamics 365 Finance and Supply Chain Management environments. It uses authorized ERP context and data; selected supported actions can propose changes for user confirmation. Microsoft recommends starting the preview with read-only roles.",
      scenario: "A client finance team could ask which purchase-order lines are overdue, then open the underlying ERP records to check the answer. Where supported, a user could review a draft action; approvals and any saved changes remain subject to the user's permissions and business validations.",
      deepDive: [
        {
          title: "Worked example: overdue purchase orders",
          intro: "Illustrative evaluation: a procurement analyst asks about overdue lines in a test legal entity. The sample contains two overdue lines of $3,000 and $1,200; the expected total is $4,200 only if both meet the agreed definition.",
          points: [
            "Document the entity, date, status, currency and definition of overdue. Create test records and a separately calculated answer key; sign in using a read-only role that should see only the intended data.",
            "From the supported ERP experience, ask which purchase-order lines are overdue. Compare each returned line and the total with the source records, including open quantities and dates, and open the linked records where available.",
            "Test an unauthorized entity, a missing or ambiguous date and a record the user cannot access. Treat an incomplete answer or missing source link as a review issue, not as evidence that no other orders exist.",
            "Record the prompt, environment, role, source references, observed result and reviewer corrections without copying sensitive data into unapproved logs. Ask the business owner whether the output is fit for the proposed use."
          ]
        },
        {
          title: "Action and preview boundaries",
          intro: "The public preview connects Copilot to supported ERP functionality under the signed-in user's permissions and administrator configuration.",
          points: [
            "Start with read-only roles as Microsoft recommends. Test supported write actions separately: inspect the proposed values, legal entity and permissions before any confirmation in a nonproduction environment.",
            "Confirmation is not a replacement for segregation of duties, business validation or an independent approval required by policy. Do not infer that every ERP action is supported.",
            "Verify preview terms, licensing, environment readiness, supported tools and data handling. Do not promise production availability or coverage across all ERP data based on the announcement.",
            "Measure time including source verification and corrections. Retain the answer-quality results, access tests and owner decision; an AI summary is not independent audit evidence."
          ]
        }
      ],
      perspectives: {
        "Tax": "Trace procurement data for possible tax-related review, but validate tax codes and treatment against source records and applicable policy.",
        "Audit": "Sample answers against source records and examine role permissions and confirmation controls; a chat answer is not independent audit evidence.",
        "Advisory": "Assess whether faster access to procure-to-pay information helps identify bottlenecks in a client's operating process.",
        "IT Consulting": "Verify ERP environment and licensing prerequisites, legal-entity context, MCP integration, permissions and the scope of supported actions."
      },
      controls: ["Use read-only roles for initial evaluation and expand permissions only after access and action tests.", "Check linked source records, legal entity and completeness before decisions; where supported, review the proposed change before confirming.", "This is a public preview with capability and eligibility limits. Validate current documentation and contractual terms before production reliance."],
      value: "Illustrative scenario: 1,000 procurement inquiries per year taking 2 minutes less each would release 33.3 hours. At $90 per hour, gross capacity value is $3,000 using unrounded time. This assumes answer verification is included; it excludes licensing, setup, review failures and ongoing support, and is not ROI.",
      steps: ["Identify read-only questions and source records that can be independently verified.", "Pilot with approved data and restricted roles; measure time, answer accuracy and missing-record cases.", "Review proposed-action controls separately before any decision to permit writes."],
      documentation: "https://www.microsoft.com/en-us/dynamics-365/blog/it-professional/2026/12/10/microsoft-copilot-in-dynamics-365-erp-apps-now-in-public-preview-chat-with-copilot-in-the-apps-you-use-every-day/"
    },
    "pages-insights": {
      reported: "Microsoft's December 14, 2026 announcement describes a preview integration exporting selected Power Pages server-side telemetry to a customer-managed Azure Application Insights resource. Supported categories include requests, dependencies, exceptions, custom logs and sign-in/sign-out events.",
      scenario: "A support team could investigate a slow client portal by correlating server request timing with supported dependency calls where correlation is available, then investigate relevant exceptions. This describes a proposed operational use, not proof of the cause of any particular incident.",
      deepDive: [
        {
          title: "Worked example: a slow test portal request",
          intro: "Illustrative scenario: a consultant investigates a slow page on a synthetic test portal. The team wants server-side evidence without collecting actual client documents.",
          points: [
            "Create or identify an approved Application Insights resource and agree category selection, access, retention and budget. Microsoft's preview requires connection-string ingestion with local authentication enabled; assess that requirement with the client's security owner.",
            "In the Power Pages management app, configure one AppInsights/ConnectionString and one AppInsights/EnabledTelemetryTypes setting for the site. Both are required. For a minimal test, choose the categories needed for requests and dependencies.",
            "Perform the known test request, allow for ingestion, and inspect the request duration and supported dependency records. Use the available correlation identifiers to connect records where present; an associated dependency is a lead, not proof of root cause.",
            "If no records appear, check the selected website, both settings, enabled categories, resource connection and ingestion delay. Retain the observation, configuration, analysis and remediation decision without including secrets."
          ]
        },
        {
          title: "Privacy and diagnostic limitations",
          intro: "This integration is a public preview for server diagnostics. It does not collect browser page views or client-side interactions and is not a complete authentication audit trail.",
          points: [
            "Microsoft says request query parameters are redacted but URL paths remain visible; custom log text is not automatically redacted. Avoid taxpayer identifiers, tokens and sensitive client content in paths and custom logs.",
            "Dependencies cover instrumented calls, not every platform or flow action. Use separate browser telemetry and product-specific diagnostics when those are needed and approved.",
            "Restrict who can query telemetry, select the minimum useful categories, configure retention and monitor ingestion cost. A connection string alone does not enable categories.",
            "Agree preview terms and a rollback path before the pilot. Compare investigation time and successful diagnosis against the existing process, including the cost and privacy review."
          ]
        }
      ],
      perspectives: {
        "Tax": "During a filing-window portal incident, review server errors and timings while avoiding unnecessary exposure of taxpayer information in logs.",
        "Audit": "Assess telemetry access, retention, integrity and monitoring ownership; authentication events are not a complete audit log.",
        "Advisory": "Establish a portal reliability baseline and incident response process before comparing service outcomes.",
        "IT Consulting": "Configure selected categories in a nonproduction environment, test dependencies and correlations, and monitor ingestion and retention cost."
      },
      controls: ["The integration is preview; confirm prerequisites, supported events and limitations in the target tenant.", "Browser page views and client interactions need separate browser telemetry. Sign-in events alone are not a complete authentication audit trail.", "Review sensitive-data collection, access, retention and Azure ingestion costs; select only the telemetry needed."],
      value: "Illustrative scenario: 60 portal incidents per year are diagnosed 15 minutes faster, releasing 15 support hours. At $100 per hour, gross capacity value is $1,500. This assumes verified diagnosis-time improvement and excludes Azure charges, setup and support; it does not quantify avoided outage loss or ROI.",
      steps: ["Baseline investigation time and agree which categories are necessary with security and privacy owners.", "Enable the preview in a test site, reproduce a known issue and inspect the resulting server and dependency telemetry.", "Measure investigation time, data collected and cost before considering a production rollout."],
      documentation: "https://learn.microsoft.com/en-us/power-pages/go-live/monitor-server-diagnostics-application-insights"
    },
    "expense-agent": {
      reported: "Microsoft announced general availability of Expense Agent for Dynamics 365 Business Central on December 16, 2026. It describes receipt capture and extraction, policy checks, approvals, travel requests and corporate-card matching. Microsoft Learn describes Business Central online: employees review expenses, approvers make decisions, and authorized users manually post approved reports.",
      scenario: "A professional-services firm could use a controlled travel-and-expense workflow for client engagements: an employee submits a receipt, verifies the extracted merchant, date, amount and category, and assigns the expense to the appropriate engagement. An approver checks the report before finance posts it. Client billing, tax treatment and the firm's own controls still require validation.",
      deepDive: [
        {
          title: "Before a pilot",
          intro: "Microsoft's setup guidance applies to Business Central online. Check the current country and language matrix and agree who owns the process before enabling the agent.",
          points: [
            "An administrator enables Expense Agent and consumption-based billing, then uses Configure Expense Agent to set access, categories, rules, approvals and accounting defaults. The documentation specifies required permission sets; do not grant broad administrator access to all expense users.",
            "The web app is available to registered expense users. Email receipt intake is optional and needs an organizational mailbox with the documented permissions. Outgoing notifications need their own configured sending account.",
            "Enable project fields if engagement-level tracking is needed. Use synthetic receipts and a test company; agree data handling, tax treatment, retention, authorization and reimbursement rules with the client."
          ]
        },
        {
          title: "Worked example: an engagement trip",
          intro: "Illustrative scenario, not a product recording: a consultant submits a $114 hotel receipt and an $86.50 client meal for project ENG-101. The expected report total is $200.50; no tax recovery or client recharge is assumed.",
          points: [
            "The employee captures the two receipts, checks the extracted merchant, date, currency and amounts, and selects the permitted project and expense categories. For the meal, the employee records the business purpose and participants required by firm policy.",
            "If itemization is required, the hotel line could be $100 room plus $14 tax. The itemizations must sum exactly to the $114 expense; the tax amount is not automatically an eligible recovery.",
            "The employee submits the report. An authorized approver checks receipts, purpose and exceptions. Finance verifies payment method, project, accounting and tax before an authorized user posts. Validate any downstream client billing before invoicing.",
            "For a corporate-card payment, compare the expense with the card transaction. Microsoft describes matching as transactions become available; investigate unmatched or incorrect matches rather than assuming a match proves policy compliance."
          ]
        },
        {
          title: "Exceptions and evidence to retain",
          intro: "The following are proposed controls; verify the actual configuration and audit history in the client's environment.",
          points: [
            "Test a missing receipt, a duplicate, a wrong currency and a disputed card match. Route unresolved cases to the employee or finance instead of posting them as clean.",
            "If Allow No Receipt is enabled, Microsoft documents a declaration for a missing original receipt. It is replacement proof, is marked non-compliant, and the report requires approval before posting. Check the client's own policy and legal requirements.",
            "Preserve the receipt or approved declaration, report and transaction references, policy exception and decision, approver, posting reference and any correction or reconciliation evidence according to the firm's retention schedule.",
            "Measure elapsed time, exception rate and rework alongside handling time; compare like-for-like reports and do not count a faster but incorrect posting as a successful outcome."
          ]
        }
      ],
      video: { url: "https://aka.ms/BC-EAYouTube", label: "Watch Microsoft's Expense Agent demonstration series", description: "Microsoft links this video series from its announcement. It covers product setup and expense scenarios; it is not a recording of the illustrative engagement example above." },
      perspectives: {
        "Tax": "Review proposed VAT and withholding amounts against local rules and receipt evidence before posting. The announcement describes suggestions, not a tax determination.",
        "Audit": "Inspect approval history, supporting receipts, policy exceptions and manual-posting permissions. Define evidence retention and test how overrides are recorded.",
        "Advisory": "Map the current travel-to-reimbursement process and handoffs, then assess whether fewer missing receipts or faster approvals justify a controlled rollout.",
        "IT Consulting": "Assess Business Central online setup, identity, roles, integrations, data residency and supported languages; validate deployment and ongoing ownership with the client."
      },
      controls: [
        "Keep employee review, independent approvals and authorized posting in the process. Test policy exceptions, duplicates and incorrect extraction; AI-assisted evaluation must be enabled.",
        "Validate personal and client data handling, retention, access and any cross-geography AI data movement with the organization's policies.",
        "Confirm available functionality, subscriptions, country and language support for the specific environment; do not assume one announcement defines all licensing requirements."
      ],
      value: "Illustrative example, not a Microsoft benchmark: 2,400 expense reports per year × 3 minutes saved per report ÷ 60 = 120 hours of potential staff capacity. At an assumed $60 fully loaded hourly rate, that is $7,200 in gross capacity value. The estimate assumes review and exceptions are already included in the future-state time; it excludes licensing, implementation, support and rework. Measure actual end-to-end times and quality before making an ROI claim.",
      steps: [
        "Baseline a sample of current reports, including employee preparation, approvals, exception handling and finance posting.",
        "Configure a limited group, policies and approvers; use representative receipts and check extraction, tax suggestions and authorization.",
        "Compare complete processing time and exception rates, review audit evidence, and decide whether the results justify expansion."
      ],
      documentation: "https://learn.microsoft.com/en-us/dynamics365/business-central/expense-management/expense-agent"
    },
    "power-pages-refresh": {
      reported: "Microsoft's December 17, 2026 announcement describes near-real-time server-side cache invalidation when Dataverse data used by a Power Pages site changes outside the site. Microsoft says invalidation typically occurs 15–20 seconds after a committed change, with updated data retrieved on the next request. The announcement does not give a guaranteed maximum or specify a release stage.",
      scenario: "A firm could display engagement-request status in a client portal while staff update the underlying Dataverse record through a model-driven app or automation. After the update, the next page request may show fresher status. This is a proposed use case: test it in the target environment before relying on it for a client commitment.",
      deepDive: [
        {
          title: "Worked example: client evidence requests",
          intro: "Illustrative design: an audit portal displays request REQ-101 as Awaiting evidence. A staff member changes its Dataverse status to Received in a model-driven app. No client data is needed for this test.",
          points: [
            "Use a test table and a test portal user authorized to see REQ-101; a second user without access should not see it. Record the initial portal value and the committed update time.",
            "Enable change tracking on the business-data table and update the status outside the website. Request the page again at measured intervals, recording when the new value appears. Repeat for create and delete operations and under representative load.",
            "Microsoft's announcement describes typical invalidation 15–20 seconds after commit, not a maximum. An already-open browser page does not refresh itself. Test page refresh behavior and provide a clear manual refresh or status-check procedure if needed."
          ]
        },
        {
          title: "Architecture and controls",
          intro: "The announcement concerns server-side caching of Dataverse business data. A fresher cache does not replace permissions, evidence validation or a user interface refresh.",
          points: [
            "Map the portal's displayed fields to the underlying data tables and confirm change tracking and table permissions for each. Test related-table changes separately; do not assume configuration or browser caches behave identically.",
            "Measure commit-to-visible latency for several samples, including peak conditions, and retain observations, test dates, identity and configuration. Define escalation and fallback when data remains stale.",
            "The linked Learn caching article still describes a 15-minute refresh SLA and does not describe the same external-change behavior as the announcement. Confirm current tenant behavior and documentation before changing an existing workaround or making a customer-facing SLA.",
            "For audit requests, Received is a workflow status, not proof the correct document is complete or sufficient. Keep the underlying evidence review and access checks."
          ]
        }
      ],
      perspectives: {
        "Tax": "A tax client portal could show a request's status after staff update it. Confirm access to each engagement and avoid exposing sensitive client data.",
        "Audit": "A portal could show whether requested evidence was received. Fresh status is not proof of evidence completeness, integrity, or audit sufficiency.",
        "Advisory": "Assess whether reducing stale portal statuses would reduce status inquiries or handoff friction, and compare the benefit with implementation effort.",
        "IT Consulting": "Test external creates, updates and deletes on tracked Dataverse tables, plus portal permissions, cache behavior, user refresh and high-volume delays."
      },
      controls: [
        "Enable Dataverse change tracking on the relevant tables. Tables without it retain their existing expiration behavior.",
        "Invalidation is asynchronous; an open browser page does not refresh itself, and heavy change volumes can increase delay. Design for stale data and verify the actual user experience.",
        "The announcement and the linked Learn caching article describe different behavior for external changes. Verify current documentation, tenant availability and configuration before making an SLA or removing an existing workaround."
      ],
      value: "Illustrative example, not a product benchmark: if 1,200 avoidable status inquiries per year are reduced by 25%, and each takes 4 minutes of staff time, 300 × 4 ÷ 60 = 20 hours of potential annual capacity. At $85 per hour, gross capacity value is $1,700. This assumes the reduction is caused by better freshness and excludes development, licensing and support. Validate inquiry volumes, causality and actual timing in a pilot.",
      steps: [
        "Measure current update-to-visible timing and the number and cause of status inquiries; select non-sensitive representative records.",
        "Enable change tracking where appropriate and test externally created, updated and deleted records using real portal permissions.",
        "Measure a range of latencies under representative load, verify open-page behavior, and document fallback and escalation paths before rollout."
      ],
      documentation: "https://learn.microsoft.com/en-us/power-pages/admin/clear-server-side-cache"
    }
  };

  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function addValueModel(parent, id, description) {
    const model = valueModels[id];
    if (!model) {
      add(parent, "p", description);
      return;
    }
    const [volume, minutes, rate, activity] = model;
    const hours = volume * minutes / 60;
    const format = (number, places) => number.toLocaleString("en-US", { maximumFractionDigits: places });
    const panel = document.createElement("section");
    panel.className = "value-panel";
    add(panel, "p", "ILLUSTRATIVE ANNUAL SCENARIO · NOT A MEASURED RESULT", "detail-label");
    const metrics = document.createElement("div");
    metrics.className = "value-metrics";
    [
      [format(volume, 0), activity + " per year"],
      [format(hours, 1) + " hours", "potential staff capacity"],
      ["$" + format(Math.round(hours * rate), 0), "gross capacity value"]
    ].forEach(([number, label]) => {
      const metric = document.createElement("div");
      add(metric, "strong", number);
      add(metric, "span", label);
      metrics.appendChild(metric);
    });
    panel.appendChild(metrics);
    add(panel, "p", `${format(volume, 0)} ${activity} × ${format(minutes, 1)} minutes less ÷ 60 = ${format(hours, 1)} hours; unrounded hours × $${format(rate, 0)}/hour = $${format(Math.round(hours * rate), 0)}.`, "value-equation");
    add(panel, "p", description, "value-explanation");
    add(panel, "p", "Illustrative assumptions are not verified savings, a customer outcome, a product benchmark, or ROI. Validate actual time, review quality and full costs in a pilot.", "value-caveat");
    parent.appendChild(panel);
  }

  BriefAnnouncements.load().then(({ rows }) => {
    const item = rows.find((row) => row.link === params.get("id"));
    if (!item) {
      content.textContent = "This announcement could not be found in the current archive. Return to the explorer to choose another update.";
      return;
    }
    content.textContent = "";
    document.title = item.title + " · Satish Paul Brief";
    const back = document.getElementById("back-to-explorer");
    const query = new URLSearchParams();
    ["date", "period", "product", "service", "stage", "guides"].forEach((key) => { if (params.get(key)) query.set(key, params.get(key)); });
    back.href = "../events/?" + query.toString() + "#explore";
    add(content, "p", item.products.join(" / ") + " · " + item.source + " · Published " + item.publishedDate, "detail-eyebrow");
    add(content, "h1", item.title);
    const guide = guides[item.guideId];
    add(content, "p", guide ? "Researched guide based on the cited Microsoft announcement and documentation. Practice scenarios and value estimates are illustrative, not product guarantees." : "An automatically assembled briefing for professional-services teams. Product and service-line tags are keyword suggestions, not editorial verification.", "detail-notice");
    if (guide) {
      const nav = document.createElement("nav");
      nav.className = "detail-jump";
      nav.setAttribute("aria-label", "On this page");
      [["Announcement", "reported"], ["Worked example", "worked-example"], ["Proposed workflow", "workflow"], ["Business value", "value"], ["Controls", "controls"], ["Pilot", "pilot"]].forEach(([label, target]) => {
        const link = add(nav, "a", label);
        link.href = "#" + target;
      });
      content.appendChild(nav);
    }
    add(content, "h2", "What Microsoft reported").id = "reported";
    add(content, "p", guide ? guide.reported : (item.summary || "A source summary is not available.").replace(/\s+The post .+ appeared first on .+\.?\s*$/i, ""));
    const source = document.createElement("a");
    const url = new URL(item.link);
    if (url.protocol !== "https:") throw new Error("Unexpected source link protocol");
    source.href = url.href;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = "Read the original Microsoft source ↗";
    content.appendChild(source);
    if (guide) {
      add(content, "h2", "How it could work");
      add(content, "p", guide.scenario);
      if (guide.video) {
        add(content, "h2", guide.video.heading || "Watch the product");
        add(content, "p", guide.video.description);
        const video = document.createElement("a");
        video.href = guide.video.url;
        video.target = "_blank";
        video.rel = "noopener noreferrer";
        video.textContent = guide.video.label + " ↗";
        content.appendChild(video);
      } else {
        add(content, "p", "A feature-specific product recording is not yet available in this guide. The workflow below is illustrative, not a recording.", "detail-video-note");
      }
      (guide.deepDive || []).forEach((section) => {
        const heading = add(content, "h2", section.title);
        if (section.title.startsWith("Worked example:")) heading.id = "worked-example";
        add(content, "p", section.intro);
        const points = document.createElement("ol");
        section.points.forEach((point) => add(points, "li", point));
        content.appendChild(points);
      });
      (guide.tables || []).forEach((data) => {
        add(content, "h2", data.title);
        add(content, "p", data.intro);
        const container = document.createElement("div");
        container.className = "detail-table-wrap";
        container.setAttribute("role", "region");
        container.setAttribute("aria-label", data.title);
        container.setAttribute("tabindex", "0");
        const table = document.createElement("table");
        table.className = "detail-table";
        const head = document.createElement("thead");
        const heading = document.createElement("tr");
        data.headers.forEach((text) => {
          const cell = add(heading, "th", text);
          cell.setAttribute("scope", "col");
        });
        head.appendChild(heading);
        table.appendChild(head);
        const body = document.createElement("tbody");
        data.rows.forEach((row) => {
          const tr = document.createElement("tr");
          row.forEach((text) => add(tr, "td", text));
          body.appendChild(tr);
        });
        table.appendChild(body);
        container.appendChild(table);
        content.appendChild(container);
      });
      if (workflows[item.guideId]) {
        add(content, "h2", "A proposed workflow").id = "workflow";
        add(content, "p", "This is an illustrative design, not an automatically deployed product workflow. Permissions, review and evidence controls must be designed and tested for the client.");
        const flow = document.createElement("ol");
        flow.className = "detail-flow";
        workflows[item.guideId].forEach((step) => add(flow, "li", step));
        content.appendChild(flow);
      }
    }
    add(content, "h2", guide ? "Applications by service line" : "Questions for your practice");
    add(content, "p", guide ? "These are proposed applications, not claims that Microsoft designed the feature specifically for these practices." : "These are possible discussion prompts, not evidence that the announcement addresses every use case. Validate applicability with the source and your client context.");
    const grid = document.createElement("div");
    grid.className = "detail-grid";
    const order = Object.keys(perspectives);
    const selectedService = params.get("service");
    const shown = order.includes(selectedService) ? [selectedService] : order;
    shown.forEach((name) => {
      const section = document.createElement("section");
      const matched = (item.industries || []).some((entry) => entry.name === name);
      add(section, "p", guide ? "ILLUSTRATIVE APPLICATION" : matched ? "AUTOMATICALLY TAGGED" : "ADDITIONAL PERSPECTIVE", "detail-label");
      add(section, "h3", name);
      add(section, "p", guide ? guide.perspectives[name] : perspectives[name]);
      grid.appendChild(section);
    });
    content.appendChild(grid);
    if (guide) {
      add(content, "h2", "Illustrative business value").id = "value";
      addValueModel(content, item.guideId, guide.value);
    }
    add(content, "h2", "Implementation considerations").id = "controls";
    const list = document.createElement("ul");
    if (guide) guide.controls.forEach((control) => add(list, "li", control));
    else item.products.forEach((area) => add(list, "li", considerations[area]));
    add(list, "li", "Verify current availability, licensing, data handling, and any claims before sharing a recommendation.");
    content.appendChild(list);
    if (guide) {
      add(content, "h2", "A practical evaluation").id = "pilot";
      const steps = document.createElement("ol");
      guide.steps.forEach((step) => add(steps, "li", step));
      content.appendChild(steps);
      if (pilotDecisions[item.guideId]) {
        add(content, "h3", "What to retain and how to decide");
        add(content, "p", pilotDecisions[item.guideId]);
      }
      const documentation = document.createElement("a");
      documentation.href = guide.documentation;
      documentation.target = "_blank";
      documentation.rel = "noopener noreferrer";
      documentation.textContent = "Read the related Microsoft resource ↗";
      content.appendChild(documentation);
      (guide.additionalSources || []).forEach(([label, url]) => {
        const link = add(content, "a", label + " ↗", "detail-source");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      });
    }
  }).catch((error) => {
    content.textContent = "The announcement could not be loaded. Please try again later.";
    console.error(error);
  });
})();
