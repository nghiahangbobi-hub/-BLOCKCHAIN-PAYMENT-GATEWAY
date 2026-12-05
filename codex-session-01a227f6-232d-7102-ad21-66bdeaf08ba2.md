# Codex conversation

## User

# Role
Bạn là Software Architect, Blockchain Developer và System Analyst, phụ trách phân tích và thiết kế EPIC-03 – Frontend DApp & Web3 Integration.

# Input
Đọc toàn bộ tài liệu trong:
- `docs/local/requirements/`
- `docs/local/dependencies/`

# Objective
Phân tích yêu cầu nghiệp vụ, kiến trúc hệ thống và sự phụ thuộc giữa EPIC-03 với các Epic còn lại trước khi triển khai code.

# Tasks

## Task 3.1 – Business Rules
Tạo `docs/local/business-rules.md`, bao gồm:
- Business Rules của EPIC-03.
- Business Rules và ràng buộc từ các Epic liên quan.
- Phạm vi MVP và Out of Scope.
- Tham chiếu Jira tương ứng.

## Task 3.2 – System Architecture
Tạo `docs/local/architecture/system-architecture.md`, bao gồm:
- Tech Stack.
- Kiến trúc tổng thể bằng Mermaid.
- Vai trò và trách nhiệm của từng thành phần.
- Dependencies và ranh giới trách nhiệm giữa các Epic.

## Task 3.3 – Integration Contracts
Tạo `docs/local/architecture/integration-contracts.md`, bao gồm:
- Input/Output giữa các Epic.
- ABI, RPC, Contract Address và Network.
- Smart Contract Functions và Events.
- API Request/Response và Data Schema.
- Các vấn đề tích hợp cần thống nhất.

## Task 3.4 – Payment Workflow
Tạo `docs/local/architecture/payment-workflow.md`, bao gồm:
- Merchant: Create Invoice và Withdraw.
- Customer: Connect Wallet, Approve và Payment.
- Payment Verification và Event Listener.
- Tích hợp Receipt và IPFS.
- Transaction Status và Exception Handling.
- Sequence Diagram bằng Mermaid.

## Task 3.5 – Review & Validation
- Đối chiếu 4 file đầu ra với tài liệu nguồn.
- Kiểm tra tính nhất quán giữa các tài liệu.
- Xác định yêu cầu còn thiếu, mâu thuẫn và dependencies chưa giải quyết.
- Liệt kê các vấn đề cần người dùng hoặc nhóm xác nhận.

# Constraints
- Giữ nguyên toàn bộ tài liệu nguồn của Phase 1–2.
- Sử dụng BR/AC hiện hành làm căn cứ yêu cầu.
- Không tự tạo thêm Business Rules hoặc Acceptance Criteria.
- Không mở rộng phạm vi ngoài EPIC-03 và MVP.
- Phân biệt rõ Confirmed, Proposed và TBD.
- Tham chiếu Jira ID cho các nội dung quan trọng.
- Không tự giả định ABI, API, Contract Address hoặc Tech Stack chưa được thống nhất.
- Trình bày ngắn gọn, rõ ràng, tránh trùng lặp nội dung.
- Không tạo hoặc chỉnh sửa AGENTS.md.
- Không chỉnh sửa source code, commit hoặc push lên Git.

# Expected Output
- Hoàn thành 4 file Markdown của Phase 3.
- Tóm tắt kết quả phân tích và thiết kế.
- Liệt kê các vấn đề cần review và xác nhận.

Chỉ thực hiện phân tích và thiết kế. Chưa lập Implementation Plan và chưa thực hiện coding.

## Assistant

Tôi sẽ đọc toàn bộ tài liệu yêu cầu và dependencies, đối chiếu BR/AC cùng Jira ID, rồi tạo 4 tài liệu Phase 3. Các điểm chưa thống nhất sẽ được đánh dấu Proposed hoặc TBD.

## Activity

    $ Get-Location; rg --files -g AGENTS.md -g CLAUDE.md -g '*' docs/local .agents 2>$null
    
    docs/local\requirements\US12-BPG-18.md
    docs/local\requirements\US11-BPG-17.md
    docs/local\requirements\US10-BPG-16.md
    docs/local\requirements\US09-BPG-15.md
    docs/local\requirements\EPIC-03.md
    docs/local\dependencies\EPIC-06.md
    docs/local\dependencies\EPIC-05.md
    docs/local\dependencies\EPIC-04.md
    docs/local\dependencies\EPIC-02.md
    docs/local\dependencies\EPIC-01.md
    docs/local\dependencies\BPG-31.md
    Path
    ----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY
    
    
    ✗ (1) • 1.71s

## Activity

    $ Get-Content -LiteralPath 'C:/Users/84352/.agents/skills/business-analyst-skill/skills/architecture-design/SKILL.md'
    ---
    name: architecture-design
    description: "Create, update or review architecture.md describing components, integrations, deployment, Mermaid diagrams and how design satisfies NFRs. Use for technical architecture documentation and trade-offs, not application implementation or infrastructure changes."
    ---
    
    # Architecture design
    
    ## Purpose
    
    Explain how responsibilities, integrations and deployment realize agreed behavior and quality requirements.
    
    ## Trigger
    
    Use for architecture/component/deployment/data-flow/sequence documentation, NFR realization and trade-off review. Document changes; do not deploy them or rewrite CI/CD.
    
    ## Required inputs
    
    - Minimum: business scope plus FR/NFR or equivalent behavior/constraints, or architecture to review.
    - Seek: API, current code/config evidence, runtime/deployment environment, external systems, constraints and ownership.
    - Optional: Data drafts, ADRs, failure evidence, capacity targets and migration direction.
    
    Read [the shared standard](../_ba-shared/references/documentation-standard.md). Uninspected deployment/current state stays reported/proposed/unknown, not deployed. Missing NFR targets stay gaps; do not invent SLAs to justify complexity.
    
    ## Workflow
    
    1. Establish system boundaries, users/external systems and evidence. Separate current state, proposed release and long-term alternatives in text/diagrams.
    2. Assign responsibilities from FRs/operationIds; define interfaces, dependencies, data ownership and trust boundaries. Where reuse/replacement is needed, explain separation of domain rules, transport and persistence.
    3. Map NFRs to components/controls, assumptions, failure modes, costs and verification. Address security, availability, performance, recovery, observability and operability proportionally to actual requirements.
    4. Describe nodes/environments, network paths, ingress/egress, storage, configuration and health/readiness/metrics semantics. Manifests prove configuration, not running deployments. Hybrid/cloud/on-prem boundaries require relevant evidence.
    5. Model a core success sequence and material failure/recovery path. Required streams need connection ownership, fan-out, reconnect/replay, scaling and proxy/drain timeouts consistent with API/Data; do not introduce streaming merely because supported.
    6. Use Mermaid context/component and deployment views plus appropriate sequence/data-flow views. Label protocols/boundaries and current/proposed state. Nodes must agree with component/topology registers.
    7. Record ADRs with alternatives, costs and revisit triggers. Explain portability seams for intended runtime replacement without writing the migration here. Avoid new stores/brokers solely for speculative expansion.
    8. Fill the template; feed feasibility findings back to FRD/API and run cross-document checks before presenting a target as accepted.
    
    ## Output structure
    
    Default: `architecture.md`. Use [the architecture template](assets/architecture.template.md): control; boundaries/current/target; components; diagrams; deployment; NFR mapping; operations/failures; ADRs; impacts/validation. Diagram placeholders are instructions, not evidence.
    
    ## Quality checklist
    
    - [ ] Current/configured/deployed/proposed states are sourced and distinct.
    - [ ] Components/diagrams agree on interfaces, ownership and trust boundaries.
    - [ ] Each NFR has realization, verification and known gaps/assumptions.
    - [ ] Failure, readiness and observability semantics are meaningful.
    - [ ] Decisions explain alternatives/costs and fit release scope.
    - [ ] Application, CI/CD and infrastructure remain outside document edits.
    
    ## Cross-document validation
    
    Apply the shared protocol. Compare components with FR/API, storage/event guarantees with Data and controls/measurements with NFRs. Check topology/proxy timeouts support API behavior. Compare migration target with this design; future components cannot appear in current-state diagrams without evidence. Missing Data means BLOCKED/deferred checks and a later revision, not fabricated storage decisions.
    ✓ • 340ms

## Activity

    $ Get-ChildItem -Force -Name; rg --files -g AGENTS.md -g CLAUDE.md; git status --short
    .git
    backend
    contracts
    docs
    frontend
    .gitignore
    README.md
    contracts\AGENTS.md
    contracts\CLAUDE.md
    ?? docs/
    ✓ • 428ms

## Activity

    $ Get-Content -LiteralPath 'C:/Users/84352/.agents/skills/business-analyst-skill/skills/_ba-shared/references/documentation-standard.md'; Get-ChildItem -LiteralPath docs/local/requirements,docs/local/dependencies -File | ForEach-Object { "`n===== $($_.FullName) ====="; Get-Content -LiteralPath $_.FullName -Encoding UTF8 }
    # Shared BA documentation standard
    
    Version: 1.0.0. Read this when using any BA skill. Distribute the six skill folders and `_ba-shared` together under one skills directory. This resource is not a seventh skill. Resolve relative links from their containing file, not the shell working directory.
    
    ## Evidence and scope
    
    Start with the business problem, affected people and desired outcome. A technology choice is a constraint or solution decision, not proof of a business need. Inspect existing documents, applicable repository instructions, implementation and tests before describing current behavior. Record repository/ref, file/section or line and inspection date. README text, filenames, dependencies and deployment manifests alone do not prove working features or live deployment. Distinguish code observed from behavior tested. Reference projects provide inspiration, not target-project requirements.
    
    Keep these dimensions separate for each material claim/requirement:
    
    | Dimension | Values / handling |
    |---|---|
    | Knowledge kind | Fact, Assumption, Decision, Open Question |
    | Provenance / verification | User-provided, source-stated, code-observed, tested, unverified; include evidence and limits |
    | Scope class | Mandatory external/project obligation, agreed release scope, optional extension, excluded; external obligations need their actual source |
    | Commitment | Proposed, accepted, deferred, rejected; accepted requires authority/evidence |
    | Implementation | Unknown, planned, code-observed, tested; never derive it from commitment |
    
    An explicit user statement establishes requested intent, not independent implementation verification. When sources disagree, record both with dates/refs and affected IDs; do not silently select one. Ask only questions blocking a valid decision; continue independent work with `TBD`, an Open Question ID, impact and resolution role. Proposed defaults are Assumptions or Decisions with status proposed. Never invent stakeholders, targets, TTLs, endpoints, entities, external obligations or approval dates as facts. Read project-specific context only when supplied/requested, not by default.
    
    ## IDs, ownership and versioning
    
    Preserve existing IDs; otherwise use BR-01, FR-01, NFR-01, RULE-01, AC-01, ENT-01, ADR-01, MIG-01, E-01, A-01, Q-01, VAL-01. Allocate next unused IDs across the set, never recycle retired IDs. Use stable OpenAPI `operationId` values as operation identifiers. Allow many-to-many trace links. Every FR names at least one BR; missing parents leave a finding and unresolved draft, never an accepted baseline.
    
    | Canonical owner | Owns |
    |---|---|
    | BRD | Problem, goals, stakeholders, BRs, scope, obligations, high-level quality expectations |
    | FRD | FRs, behavior, RULEs, ACs, measurable NFRs and their BR/constraint sources |
    | API contract | HTTP operations, wire schemas, validation, status/error bodies, event wire format |
    | Architecture | Components, topology, integrations, NFR realization, ADRs |
    | Data contract | Logical entities, storage mappings, lifecycle, consistency, API-field mappings |
    | Migration plan | Replacement sequence, parity evidence, cutover, rollback |
    
    Link canonical definitions by ID/path elsewhere. Data describes API-field mappings without redefining wire schemas. Migration cannot silently revise API behavior. Respect equivalent existing headings instead of reformatting unnecessarily.
    
    Each Markdown output includes document ID/type, version, status, date, owner role (TBD if unknown), source refs, upstream versions, short change log, evidence/assumptions/questions and validation findings. Status: draft, review, accepted or superseded; no approval claims without evidence. OpenAPI uses `info.version` for API version and `x-document-control` for equivalent metadata. `openapi` is the specification version. Follow project version conventions; identify breaking changes and affected consumers explicitly.
    
    ## Workflow and change propagation
    
    Default initialization: BRD -> FRD -> API -> Architecture -> Data -> Migration. Dependencies are on information, not executing other skills; supplied equivalents suffice. Absent upstream artifacts allow only supported partial drafts. Read relevant sections, not all documents by default. Do not manufacture a full document chain just to populate a template.
    
    API may propose wire entities before storage design. Data constraints may require revisiting API/architecture. For inconsistencies:
    
    1. Locate conflicting claims, IDs and versions; explain business effect/severity.
    2. Propose the smallest correction at the canonical owner, downstream impacts and compatibility effects.
    3. Apply document edits only within requested scope. Record other updates as findings, not silently changed commitments.
    4. Update change log, rerun affected checks and keep unresolved blockers visible.
    
    For important choices record ADR ID, problem/constraints, alternatives, proposed/chosen option, rationale, costs and revisit trigger. Do not expand scope to justify a pattern. Mark irrelevant template sections N/A with reason. Match the user's output language; preserve IDs and contract names.
    
    ## Cross-document validation
    
    Apply this protocol plus the active skill's specific checks. Inspect actual content, not just matching IDs.
    
    | Check | Comparison |
    |---|---|
    | Business coverage | Each FR maps to an existing BR with compatible scope/commitment; each in-scope BR has FR coverage or explicit non-software outcome/deferment |
    | Behavior coverage | Each operation has `x-fr-ids`; each HTTP FR identifies its operations or a gap; UI/internal FRs can explain HTTP N/A |
    | Contract agreement | Types, required/optional/null, enums, ID/time encoding, errors, permissions and transitions agree across FRD/API/Data |
    | Data support | Persisted API fields map to storage; derived/transient fields name their source; lifecycle/concurrency support RULEs/ACs |
    | NFR realization | Each NFR has component/control, trade-off and verification in architecture, or a visible gap |
    | Migration invariants | Old/new implementations preserve baseline behavior, wire/storage semantics and NFRs, or expose a separate breaking-change proposal |
    | Evidence/versions | Sources support claims, planned items remain planned, versions align and retired/orphan IDs are not treated as active |
    
    Results: PASS, FAIL, BLOCKED (necessary evidence absent) or N/A with reason. Missing downstream documents are BLOCKED/deferred, never PASS. Use this finding shape in the active output:
    
    | ID | Check / severity | Locations + versions / IDs | Expected vs observed | Impact | Correction / owner role | Result / follow-up |
    |---|---|---|---|---|---|---|
    
    Severity: blocker = invalid/breaking commitment/contract; major = material gap; minor = clarity/maintenance. Summarize checked and unchecked scope. Unresolved blockers permit draft delivery, not a baseline-ready claim. Mechanical checks do not prove semantic consistency.
    
    ## Delivery boundary
    
    Create/review requested documentation only. Do not modify application code, infrastructure, CI/CD, production state or execute migrations. Read-only inspection and local document validation are appropriate. Return output paths, document status, important decisions, open questions and validation limits. Synthetic examples are never project evidence.
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\EPIC-03.md =====
    # EPIC-03 | Frontend DApp & Web3 Integration
    
    ## Mục tiêu
    
    Xây dựng Merchant Dashboard và Customer Checkout, kết nối ví và đồng bộ trạng thái thanh toán từ Blockchain.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-09: Merchant Dashboard & Payment Link/QR
    * US-10: Checkout Page & MetaMask
    * US-11: Web3.py Payment API & Event Listener
    * US-12: Transaction Status & Error Handling
    
    ## Hoàn thành khi
    
    Giao diện demo ba nghiệp vụ on-chain createInvoice, payInvoice, withdrawFunds, đọc dữ liệu và hiển thị trạng thái. Ứng dụng chỉ xác nhận Paid sau khi xác minh giao dịch thành công; luồng demo ổn định, bảo vệ dữ liệu nhạy cảm nếu phát sinh.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 2 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Người dùng kết nối và ký giao dịch bằng MetaMask. Không thu thập Private Key hoặc Seed Phrase.
    * **BR02:** Blockchain là nguồn dữ liệu chính. Web3.py đồng bộ trạng thái dựa trên giao dịch đã được xác minh thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-09 / BPG-15 – Merchant Dashboard:** Giao diện kết nối ví, nhập Order ID và danh sách mặt hàng (số lượng, đơn giá), tính tổng tiền, tạo hóa đơn on-chain; hiển thị invoiceId, số tiền/trạng thái, Payment Link hoặc QR dẫn đúng Checkout; chức năng rút tiền cho Merchant có quyền.
    * **US-10 / BPG-16 – Checkout & MetaMask:** Trang Checkout đọc đúng hóa đơn, giá gốc, chiết khấu, số tiền phải trả và trạng thái; kết nối MetaMask, approve khi cần và ký payInvoice; thông báo lỗi rõ ràng. Không thu thập Private Key/Seed Phrase.
    * **US-11 / BPG-17 – Web3.py Payment API & Event Listener:** Source code Payment API đọc hóa đơn/trạng thái từ Sepolia; listener xử lý receipt/log InvoicePaid của đúng contract, xác minh invoiceId và giao dịch thành công; dữ liệu thanh toán đã xác minh cho các module khác; xử lý Event lặp không tạo hành động/biên lai trùng.
    * **US-12 / BPG-18 – Transaction Status & Error Handling:** Giao diện trạng thái hóa đơn Unpaid/Paid/Withdrawn tách khỏi trạng thái giao dịch Pending/thành công/thất bại; Transaction Hash khi có, liên kết explorer, thông báo lỗi và đồng bộ lại khi refresh.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** Luồng UI gọi createInvoice/payInvoice/withdrawFunds theo ABI đã thống nhất; dữ liệu đầu vào tạo hóa đơn gồm Order ID, tổng tiền hợp lệ và ví ký giao dịch. Kết quả được đọc lại từ Blockchain, không tự gán Paid.
    * **Cho EPIC-02 (BPG-6):** Luồng kết nối ví, đọc balance/allowance và trạng thái sở hữu NFT, approve cho đúng PaymentGateway và thanh toán theo số tiền Smart Contract xác định.
    * **Cho EPIC-04 (BPG-8):** Dữ liệu Digital Invoice gồm Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng tiền và tham chiếu invoiceId/Merchant để liên kết CID; luồng truyền tham chiếu hóa đơn và ví cho truy xuất tài liệu. Sau khi xác minh thanh toán, chuyển dữ liệu invoiceId, Merchant, Customer, giá gốc, chiết khấu, số thực trả và Transaction Hash từ Blockchain cho module Receipt; chỉ kích hoạt tạo biên lai khi giao dịch hợp lệ. Phối hợp EPIC-04 về giao diện lịch sử, xem/tải tài liệu và xác thực chữ ký ví.
    * **Cho EPIC-05/06:** DApp chạy được, luồng demo Merchant/Customer, API và minh chứng giao dịch/trạng thái/lỗi.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước API contract (request, response, lỗi và cấu trúc dữ liệu thanh toán đã xác minh), schema Digital Invoice và quy ước tích hợp listener/Receipt theo BPG-31. Có thể phát triển UI bằng mock ABI/API rồi thay bằng ABI, địa chỉ và API thực khi EPIC-01/02/04 bàn giao. Tên endpoint và schema chi tiết do nhóm thống nhất, không phải AC mới. EPIC-03 phụ trách xác minh/dữ liệu thanh toán; EPIC-04 phụ trách tạo, bảo vệ và truy xuất tài liệu.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-15: Search, filter, pagination, tải QR PNG, dashboard thống kê nâng cao.
    * BPG-16: Tối ưu Checkout và trải nghiệm nâng cao.
    * BPG-17: Bắt buộc đúng 2 confirmations, checkpoint/backfill và xử lý reorg nâng cao.
    * BPG-18: Lịch sử giao dịch chi tiết, hiển thị phí gas, xử lý giao dịch dropped/replaced nâng cao.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US09-BPG-15.md =====
    # [US-09] Merchant Dashboard & Payment Link/QR – Trang người bán
    
    ## 1. User Story
    
    Là Merchant, tôi muốn quản lý hóa đơn, tạo QR hoặc đường dẫn thanh toán để gửi cho Customer.
    
    ## 2. Mô tả chức năng
    
    Xây dựng Merchant Dashboard hiển thị hóa đơn và trạng thái; Merchant nhập mã đơn hàng và danh sách mặt hàng để tính tổng tiền, tạo hóa đơn bằng createInvoice() và chia sẻ link/QR dẫn đến đúng invoiceId. Chức năng rút tiền chỉ dành cho Merchant sở hữu hóa đơn đã Paid và chưa rút.
    
    ## 3. Flow
    
    1. Merchant kết nối ví và mở Dashboard.
    2. Nhập mã đơn hàng, mặt hàng, số lượng và đơn giá; kiểm tra tổng giá trị mặt hàng khớp số tiền hóa đơn rồi ký giao dịch tạo hóa đơn.
    3. Sau giao dịch thành công, Dashboard hiển thị invoiceId, trạng thái Unpaid, link hoặc mã QR tương ứng.
    4. Merchant xem hóa đơn của mình và rút tiền nếu đủ điều kiện theo BR của EPIC-01.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Merchant tạo được hóa đơn qua Dashboard và gửi giao dịch on-chain; tổng giá trị các mặt hàng (số lượng × đơn giá) phải khớp số tiền hóa đơn.
    * **AC02:** Link/QR chứa đúng tham chiếu hóa đơn và mở được Checkout tương ứng.
    * **AC03:** Dashboard đọc, hiển thị chính xác trạng thái và số tiền từ contract.
    * **AC04:** Chỉ ví Merchant hợp lệ được thực hiện rút tiền qua UI; sai quyền được xử lý rõ ràng.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US10-BPG-16.md =====
    # [US-10] Checkout Page & MetaMask – Trang thanh toán
    
    ## 1. User Story
    
    Là Customer, tôi muốn mở trang Checkout, xem hóa đơn và ký thanh toán qua MetaMask để trả tiền cho Merchant.
    
    ## 2. Mô tả chức năng
    
    Trang Checkout hiển thị mã đơn, Merchant, số tiền, giảm giá nếu có và trạng thái hóa đơn. Kết nối MetaMask để thực hiện approve (ERC-20) và payInvoice.
    
    ## 3. Flow
    
    1. Customer mở link/QR hóa đơn.
    2. Trang tải thông tin hóa đơn từ contract và kiểm tra trạng thái; chỉ hóa đơn tồn tại, Unpaid được thanh toán.
    3. Customer kết nối MetaMask, xem số tiền phải trả sau chiết khấu theo Smart Contract và cấp quyền MyUSD nếu allowance chưa đủ.
    4. Customer nhấn Pay Now và ký giao dịch.
    5. Trang theo dõi kết quả; chỉ xác nhận Paid khi giao dịch thành công.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Checkout đọc được dữ liệu hóa đơn trực tiếp từ blockchain.
    * **AC02:** Chỉ cho phép thanh toán hóa đơn tồn tại và có trạng thái Unpaid; hiển thị đúng số tiền phải trả sau chiết khấu theo Smart Contract.
    * **AC03:** MetaMask xác nhận giao dịch, frontend không thu thập private key hoặc seed phrase.
    * **AC04:** Nếu từ chối ký, sai mạng hoặc không đủ số dư, trang báo lỗi rõ ràng mà không đánh dấu Paid.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US11-BPG-17.md =====
    # [US-11] Web3.py Payment API & Event Listener – API và sự kiện
    
    ## 1. User Story
    
    Là Developer, tôi muốn Web3.py kết nối PaymentGateway và theo dõi InvoicePaid để đồng bộ kết quả on-chain với ứng dụng.
    
    ## 2. Mô tả chức năng
    
    Xây dựng API đọc thông tin hóa đơn/trạng thái và Event Listener đọc transaction receipt hoặc logs của Smart Contract. Backend chỉ đánh dấu thanh toán sau khi xác nhận giao dịch thành công.
    
    ## 3. Flow
    
    1. Frontend yêu cầu dữ liệu hóa đơn từ Payment API.
    2. Web3.py đọc contract qua Ethereum RPC.
    3. Sau khi Customer gửi giao dịch, listener lấy receipt/log InvoicePaid.
    4. Backend kiểm tra đúng contract, invoiceId và giao dịch thành công.
    5. API trả trạng thái để Dashboard/Checkout cập nhật.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** API đọc được thông tin hóa đơn và trạng thái từ blockchain.
    * **AC02:** Listener nhận, phân tích đúng Event InvoicePaid của contract đã triển khai.
    * **AC03:** Không ghi nhận Paid đối với giao dịch pending, failed hoặc không thuộc contract.
    * **AC04:** Xử lý lại một Event không tạo biên lai/hành động trùng (idempotency).
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US12-BPG-18.md =====
    # [US-12] Transaction Status & Error Handling – Trạng thái giao dịch
    
    ## 1. User Story
    
    Là người dùng, tôi muốn thấy trạng thái và lỗi giao dịch rõ ràng để biết hóa đơn đã thanh toán thành công hay chưa.
    
    ## 2. Mô tả chức năng
    
    Frontend hiển thị riêng trạng thái hóa đơn (Unpaid, Paid, Withdrawn) và trạng thái giao dịch (Pending, thành công, thất bại/từ chối). Dữ liệu đồng bộ từ contract/Web3.py, hiển thị Transaction Hash khi có và cho phép tra cứu lại.
    
    ## 3. Flow
    
    1. Người dùng gửi yêu cầu tạo/thanh toán/rút tiền.
    2. Giao diện hiển thị Pending khi chờ xác nhận.
    3. Listener hoặc truy vấn receipt xác minh kết quả giao dịch và đọc trạng thái hóa đơn từ Blockchain; Pending không đồng nghĩa Paid.
    4. Người dùng xem thông báo thành công/thất bại và liên kết explorer.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Trạng thái hiển thị không đánh đồng Pending với Paid.
    * **AC02:** Giao dịch thành công có Transaction Hash và trạng thái khớp blockchain.
    * **AC03:** Các lỗi revert, từ chối ví, sai mạng và RPC được thông báo dễ hiểu.
    * **AC04:** Refresh trang vẫn lấy lại trạng thái on-chain đúng, không thanh toán lặp.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\BPG-31.md =====
    # [TASK] Define Tech Stack & System Architecture – Thống nhất công nghệ và kiến trúc
    
    ## Mục tiêu
    
    Thống nhất công nghệ và hợp đồng giao tiếp giữa 4 thành phần trước khi các thành viên phát triển song song. Task độc lập, phục vụ EPIC-01 đến EPIC-04.
    
    ## Công việc cần thực hiện
    
    * Chốt tech stack phù hợp đề tài: Solidity/Hardhat/OpenZeppelin; React/Vite/ethers.js; Python/FastAPI/Web3.py; IPFS/Pinata; Ethereum Sepolia (đây là stack đề xuất, cần cả nhóm thống nhất).
    * Vẽ sơ đồ kiến trúc: Merchant/Customer → Frontend/MetaMask → PaymentGateway/Token/NFT; backend Event Listener → Receipt PDF/IPFS.
    * Định nghĩa interfaces và dữ liệu chung: `invoiceId`, số tiền/decimals, ABI & contract addresses, `createInvoice()`, `payInvoice()`, `withdrawFunds()`, `InvoicePaid`, JSON hóa đơn/receipt, CID và API.
    * Đồng bộ quy tắc nghiệp vụ với 17 BR tại các Epic và 100 AC tại Story; sử dụng BR/AC hiện hành làm chuẩn, không đưa yêu cầu On Hold vào phạm vi MVP.
    * Thống nhất trách nhiệm tích hợp của từng thành viên, cách lưu tài liệu và cập nhật thay đổi.
    
    ## Acceptance / Definition of Done
    
    * **DoD01:** Có danh sách stack đã được 4 thành viên đồng ý.
    * **DoD02:** Có sơ đồ kiến trúc và luồng thanh toán tổng quan trong repository/tài liệu nhóm.
    * **DoD03:** Có bản mô tả contract interface, event, API, schema và quy tắc quan trọng đủ để các phần phát triển độc lập.
    * **DoD04:** Các thành viên đã review, thống nhất phiên bản giao diện chung và biết đầu mối hỗ trợ.
    
    **Phân biệt:** Đây là tài liệu thiết kế đầu dự án, không thay thế US-21 (báo cáo kiến trúc cuối kỳ).
    
    ## Quy ước tích hợp MVP
    
    * **Smart Contract (BPG-1):** Sepolia; Invoice ID duy nhất, Order ID duy nhất theo Merchant, số tiền > 0, Merchant cố định; Unpaid → Paid → Withdrawn. Không sửa/xóa/hủy hoặc thanh toán trùng. Chỉ Merchant sở hữu được rút toàn bộ tiền thực thu một lần, phí dịch vụ 0%, gas bằng ETH do người gửi trả.
    * **Token/NFT (BPG-6):** MyUSD ERC-20 thử nghiệm; balance và allowance phải đủ, transferFrom đúng số tiền phải trả, không thu allowance dư. Giảm 10% nếu đã sở hữu NFT trước thanh toán, không cộng dồn; Round Half Up đến 2 chữ số thập phân. Mint một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD.
    * **Frontend/Web3.py (BPG-7):** MetaMask ký giao dịch; không thu private key/seed phrase. Dashboard tạo hóa đơn có tổng mặt hàng khớp số tiền, link/QR dẫn đến Checkout. Blockchain là nguồn chính; Web3.py xác minh giao dịch thành công trước khi ứng dụng cập nhật Paid; phân biệt trạng thái giao dịch và hóa đơn.
    * **IPFS/RBAC (BPG-8):** Invoice JSON, Merchant Profile, Receipt PDF liên kết đúng CID. Backend tự động tạo một biên lai chính thức sau thanh toán thành công, có giá gốc, chiết khấu, số thực trả, transaction hash; mã hóa trước upload. Lỗi IPFS không đảo ngược thanh toán. Checkout được đọc dữ liệu công khai cần thiết; tài liệu riêng tư yêu cầu xác minh chữ ký ví và quyền theo tài nguyên.
    * **Giao tiếp giữa các module cần thống nhất:** ABI, contract addresses, hàm createInvoice/payInvoice/withdrawFunds, dữ liệu đọc hóa đơn và số phải trả, event InvoicePaid, schema Invoice/Receipt/Profile, CID mapping, API xác thực và truy xuất tài liệu. Thiết kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
    * **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
    * **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.
    
    Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-01.md =====
    # EPIC-01 | Smart Contract & Payment Core
    
    ## Mục tiêu
    
    Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.
    
    ## Mô tả
    
    Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.
    
    ## Phạm vi (4 User Stories)
    
    * US-01: Create Invoice – Tạo hóa đơn.
    * US-02: Pay Invoice – Thanh toán hóa đơn.
    * US-03: Withdraw Funds – Rút tiền.
    * US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.
    
    ## Hoàn thành khi
    
    Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
    * **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
    * **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
    * **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
    * **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
    * **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
    * **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
    * **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
    * **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
    * **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
    * **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
    * BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
    * BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
    * BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
    * Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-02.md =====
    # EPIC-02 | ERC-20 Token & Loyalty NFT
    
    ## Mục tiêu
    
    Tạo token thanh toán MyUSD và NFT khách hàng thân thiết, tích hợp thanh toán và chiết khấu ngay trong Smart Contract.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-05: Create MyUSD ERC-20 Token
    * US-06: ERC-20 Approve & TransferFrom Payment
    * US-07: Mint Loyalty NFT
    * US-08: Apply Loyalty NFT Discount
    
    ## Hoàn thành khi
    
    Deploy token và NFT contract trên Sepolia; demo approve/transferFrom, mint một NFT cho mỗi hóa đơn có số tiền thực trả trên 100 MYUSD và chiết khấu cố định 10% cho ví đã sở hữu NFT hợp lệ; có giao dịch minh chứng.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 4 (10 điểm); kết nối với nghiệp vụ thanh toán ở Tiêu chí 1.
    
    ## Business Rules
    
    * **BR01:** Sử dụng MyUSD ERC-20 thử nghiệm, không đại diện cho tiền thật.
    * **BR02:** Customer sở hữu Loyalty NFT hợp lệ trước khi thanh toán được giảm 10%. Không cộng dồn chiết khấu khi sở hữu nhiều NFT.
    * **BR03:** Tự động Mint một NFT cho mỗi hóa đơn thanh toán thành công có số tiền thực trả lớn hơn 100 MYUSD.
    * **BR04:** Smart Contract quyết định số tiền thực trả. Áp dụng Round Half Up đến hai chữ số thập phân.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-05 / BPG-11 – Create MyUSD:** Source code MyUSD ERC-20, ABI, Contract Address trên Sepolia; thông số token (tên, ký hiệu, decimals, nguồn cung đã thống nhất); ví thử nghiệm được cấp token; minh chứng balanceOf/transfer/approve/transferFrom. MyUSD là token thử nghiệm, không bảo đảm bằng tiền thật.
    * **US-06 / BPG-12 – Approve & TransferFrom:** Interface ERC-20 cho PaymentGateway; balance, allowance, số tiền cần thanh toán, kết quả chuyển token và số dư/allowance trước–sau. Minh chứng chỉ thu đúng số tiền phải trả; thiếu balance/allowance hoặc thanh toán lặp không được ghi nhận Paid.
    * **US-07 / BPG-13 – Mint Loyalty NFT:** Source code Loyalty NFT ERC-721, ABI, Contract Address trên Sepolia; dữ liệu tokenId và owner address truy vấn được. Minh chứng mint đúng một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD; không mint tại ngưỡng bằng/dưới 100 hoặc giao dịch thất bại.
    * **US-08 / BPG-14 – NFT Discount:** Interface kiểm tra NFT hợp lệ và logic tính giá gốc, chiết khấu, số tiền phải trả; giảm cố định 10% một lần cho ví đã có NFT trước thanh toán, Round Half Up đến hai chữ số thập phân, không cộng dồn. Minh chứng có/không có NFT và Checkout khớp kết quả Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** MyUSD và Loyalty NFT ABI/Contract Address; interface balanceOf, allowance, transferFrom, kiểm tra quyền sở hữu NFT và mint; quy ước decimals, tính chiết khấu, số tiền thực trả và điều kiện thưởng. Logic tích hợp trong PaymentGateway do EPIC-01/02 phối hợp, không tính giảm giá hai lần.
    * **Cho EPIC-03 (BPG-7):** Token/NFT ABI và địa chỉ contract; interface đọc balance, allowance, sở hữu NFT; quy ước approve cho PaymentGateway, cách hiển thị số tiền phải trả do Smart Contract xác định và thông tin NFT nhận được.
    * **Cho EPIC-04 (BPG-8), qua dữ liệu thanh toán đã xác minh của EPIC-01/03:** Giá trị chiết khấu và số tiền thực trả dùng trên Receipt; không lấy số tiền từ dữ liệu hiển thị chưa xác nhận.
    * **Cho EPIC-05/06:** Địa chỉ contract, ví/token thử nghiệm, kết quả test ERC-20, NFT và discount, Transaction Hash minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface ERC-20/NFT, thông số token và quy ước tính tiền theo BPG-31; cung cấp ABI, địa chỉ Sepolia và dữ liệu ví thử nghiệm sau deploy. Không gửi Private Key/Seed Phrase. Tên hàm mint và interface chi tiết thống nhất với EPIC-01; không bổ sung chức năng Faucet, Burn hoặc ưu đãi ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-11: Faucet, burn token, quản lý nguồn cung nâng cao.
    * BPG-13: Soulbound NFT (cấm chuyển nhượng), khôi phục NFT khi mất ví, NFT marketplace.
    * BPG-14: Nhiều chương trình ưu đãi hoặc tỷ lệ chiết khấu tùy chỉnh.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-04.md =====
    # EPIC-04 | IPFS Storage & Access Control
    
    ## Mục tiêu
    
    Lưu và truy xuất hóa đơn/biên lai/tài liệu người bán bằng IPFS, đồng thời áp dụng RBAC bảo vệ quyền xem tài nguyên.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-13: Upload Digital Invoice & Merchant Profile
    * US-14: Generate & Upload Payment Receipt PDF
    * US-15: Retrieve Invoice & Receipt From IPFS
    * US-16: Role-Based Access & Sensitive Data Protection
    
    ## Hoàn thành khi
    
    IPFS chứa đủ ba loại dữ liệu: Invoice JSON, Receipt PDF, Merchant Profile; demo upload và retrieve; có kiểm soát quyền theo vai trò và mã hóa dữ liệu nhạy cảm trước khi đưa lên IPFS.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 3 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Digital Invoice, Payment Receipt và Merchant Profile phải liên kết đúng tài nguyên thông qua CID.
    * **BR02:** Mỗi hóa đơn thanh toán thành công có một biên lai chính thức. Lỗi IPFS không làm thay đổi kết quả thanh toán Blockchain.
    * **BR03:** Dữ liệu nhạy cảm phải được mã hóa trước khi lưu lên IPFS. Không công khai khóa giải mã.
    * **BR04:** Quyền truy cập tài nguyên riêng tư được xác định dựa trên quyền sở hữu ví, vai trò và quan hệ với tài nguyên.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-13 / BPG-19 – Upload Digital Invoice & Merchant Profile:** Digital Invoice JSON chứa mặt hàng, số lượng, đơn giá; Merchant Profile chứa thông tin nhận diện và chính sách hoàn tiền. Chức năng upload IPFS, CID hợp lệ và mapping CID đúng invoiceId/Merchant; truy xuất đúng nội dung, không lưu dữ liệu cá nhân nhạy cảm dưới dạng plaintext.
    * **US-14 / BPG-20 – Generate & Upload Receipt:** Module tự động tạo Payment Receipt PDF từ giao dịch đã xác minh thành công, chứa tối thiểu invoiceId, giá gốc, chiết khấu, số thực trả và Transaction Hash. PDF được mã hóa trước upload, có Receipt CID và mapping đúng hóa đơn. Mỗi hóa đơn thanh toán thành công có một biên lai chính thức; Event lặp không tạo bản sao; lỗi IPFS không đảo ngược thanh toán.
    * **US-15 / BPG-21 – Retrieve Documents:** Chức năng/API đọc đúng CID, truy xuất Invoice JSON, Receipt PDF, Merchant Profile; giải mã khi có quyền, hỗ trợ xem/tải PDF và lịch sử hóa đơn của Customer thực tế đã thanh toán; thông báo lỗi thiếu CID/file hoặc tải thất bại.
    * **US-16 / BPG-22 – RBAC & Sensitive Data Protection:** Ma trận quyền Merchant/Customer theo từng tài nguyên; cơ chế xác minh chữ ký sở hữu ví, kiểm tra quan hệ với hóa đơn, mã hóa/giải mã và từ chối truy cập trái phép. Có minh chứng truy cập được phép/bị từ chối và không thể đọc plaintext nhạy cảm chỉ bằng CID; không công khai khóa giải mã.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-03 (BPG-7):** Document API/Interface cho upload Invoice/Profile, truy xuất thông tin được phép công khai trước thanh toán, xem lịch sử và tải biên lai theo quyền; CID hoặc tham chiếu tài nguyên, kết quả truy xuất, trạng thái có/không có biên lai và thông báo lỗi. Quy ước request/response, xác thực chữ ký ví, permission denied và dữ liệu tài liệu đã giải mã chỉ cung cấp cho người có quyền.
    * **Phối hợp EPIC-01/03:** Quy ước mapping invoiceId/Merchant với Invoice CID, Receipt CID và Profile CID. Nhận dữ liệu on-chain đã xác minh để tạo Receipt, đối chiếu Merchant sở hữu và Customer đã thanh toán. Không yêu cầu PaymentGateway chờ upload IPFS mới được Paid hoặc Withdrawn.
    * **Cho EPIC-05/06:** Ba loại tài liệu mẫu, CID và minh chứng upload/retrieve, PDF mở được có Transaction Hash, kết quả kiểm thử mã hóa/RBAC, xử lý Event lặp và lỗi IPFS; không đưa secret hoặc khóa giải mã vào minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước schema Invoice/Profile/Receipt, quy ước CID mapping, ma trận quyền và Document API contract để EPIC-03 tích hợp với mock data. Sau khi triển khai, cung cấp API hoạt động và CID mẫu trên IPFS cùng hướng dẫn kiểm thử theo quyền. Vị trí lưu mapping, tên endpoint và kỹ thuật triển khai cụ thể thống nhất theo BPG-31; không bổ sung nghiệp vụ ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-19: Ràng buộc độ dài từng trường dữ liệu và quản lý phiên bản hồ sơ nâng cao.
    * BPG-20: Retry tự động đúng 3 lần, trạng thái Receipt chi tiết.
    * BPG-21: Search/filter/pagination lịch sử.
    * BPG-22: Thời hạn nonce 5 phút/session 60 phút cố định, quản lý và xoay vòng khóa nâng cao. Xác thực quyền sở hữu ví, chống phát lại chữ ký, bảo vệ khóa và RBAC cơ bản vẫn thuộc MVP.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-05.md =====
    # EPIC-05 | Integration, Security & Testing
    
    ## Mục tiêu
    
    Kiểm thử điều kiện nghiệp vụ, bảo mật và tích hợp E2E để đảm bảo demo thanh toán chính xác, ổn định.
    
    ## Mô tả
    
    Epic kiểm thử tích hợp và nghiệp vụ theo Business Rules của EPIC-01 đến EPIC-04; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-17: Payment & Withdrawal Negative Tests
    * US-18: End-to-End Payment Flow
    * US-19: Token, NFT, IPFS & RBAC Integration Tests
    * US-20: Testnet Demo Data & Evidence
    
    ## Hoàn thành khi
    
    Test đủ luồng tích cực/tiêu cực và các chức năng rubric; lưu bằng chứng chạy thật trên testnet; mục tiêu 0 lỗi giao dịch trong demo (rubric cho phép tối đa 1).
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Đảm bảo chất lượng cho Tiêu chí 1–4.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-5/BPG-23–26: Số lượng test case cố định và số lần diễn tập bắt buộc; CI/CD nâng cao. Vẫn kiểm thử đầy đủ BR/AC hiện hành và lưu minh chứng.
    
    
    ===== D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-06.md =====
    # EPIC-06 | Documentation, Presentation & Demo
    
    ## Mục tiêu
    
    Hoàn thiện báo cáo, slide và minh chứng demo đúng quy định Rubik.xlsx, có liên hệ giá trị thanh toán xuyên biên giới.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-21: Technical Report & Architecture
    * US-22: Word Report Format & References
    * US-23: Presentation Slides
    * US-24: Final Demo & Rubric Checklist
    
    ## Hoàn thành khi
    
    Báo cáo và slide không lỗi chính tả; hình/bảng có caption; có bảng chữ viết tắt, tài liệu tham khảo; font Word >14 và slide >18; màu tương phản; nếu dùng video phải có caption; đối chiếu tất cả 5 nhóm tiêu chí.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 5 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Word và Slide phải đáp ứng đầy đủ yêu cầu định dạng trong Rubik.xlsx.
    * **BR02:** Báo cáo, kiểm thử và Demo phải có minh chứng thực tế. Video nếu sử dụng phải có Caption.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-27: Bắt buộc đủ 5 sơ đồ kỹ thuật.
    * BPG-28: Giãn dòng, font family cụ thể, chuẩn IEEE bắt buộc.
    * BPG-29: Bắt buộc 15 slide.
    * BPG-30: Bộ tài liệu bàn giao mở rộng. Vẫn tuân thủ đầy đủ Rubik và yêu cầu chính thức của giảng viên.
    
    ✓ • 674ms

## Assistant

Tôi đang áp dụng skill `architecture-design` để giữ rõ ranh giới trách nhiệm và truy vết các quyết định về nguồn. Tài liệu hiện xác nhận Sepolia, MetaMask và Web3.py; ABI, địa chỉ contract, endpoint và schema chi tiết vẫn cần nhóm thống nhất theo BPG-31.

## Activity

    $ Get-Content -LiteralPath docs/local/dependencies/BPG-31.md,docs/local/dependencies/EPIC-01.md -Encoding UTF8
    # [TASK] Define Tech Stack & System Architecture – Thống nhất công nghệ và kiến trúc
    
    ## Mục tiêu
    
    Thống nhất công nghệ và hợp đồng giao tiếp giữa 4 thành phần trước khi các thành viên phát triển song song. Task độc lập, phục vụ EPIC-01 đến EPIC-04.
    
    ## Công việc cần thực hiện
    
    * Chốt tech stack phù hợp đề tài: Solidity/Hardhat/OpenZeppelin; React/Vite/ethers.js; Python/FastAPI/Web3.py; IPFS/Pinata; Ethereum Sepolia (đây là stack đề xuất, cần cả nhóm thống nhất).
    * Vẽ sơ đồ kiến trúc: Merchant/Customer → Frontend/MetaMask → PaymentGateway/Token/NFT; backend Event Listener → Receipt PDF/IPFS.
    * Định nghĩa interfaces và dữ liệu chung: `invoiceId`, số tiền/decimals, ABI & contract addresses, `createInvoice()`, `payInvoice()`, `withdrawFunds()`, `InvoicePaid`, JSON hóa đơn/receipt, CID và API.
    * Đồng bộ quy tắc nghiệp vụ với 17 BR tại các Epic và 100 AC tại Story; sử dụng BR/AC hiện hành làm chuẩn, không đưa yêu cầu On Hold vào phạm vi MVP.
    * Thống nhất trách nhiệm tích hợp của từng thành viên, cách lưu tài liệu và cập nhật thay đổi.
    
    ## Acceptance / Definition of Done
    
    * **DoD01:** Có danh sách stack đã được 4 thành viên đồng ý.
    * **DoD02:** Có sơ đồ kiến trúc và luồng thanh toán tổng quan trong repository/tài liệu nhóm.
    * **DoD03:** Có bản mô tả contract interface, event, API, schema và quy tắc quan trọng đủ để các phần phát triển độc lập.
    * **DoD04:** Các thành viên đã review, thống nhất phiên bản giao diện chung và biết đầu mối hỗ trợ.
    
    **Phân biệt:** Đây là tài liệu thiết kế đầu dự án, không thay thế US-21 (báo cáo kiến trúc cuối kỳ).
    
    ## Quy ước tích hợp MVP
    
    * **Smart Contract (BPG-1):** Sepolia; Invoice ID duy nhất, Order ID duy nhất theo Merchant, số tiền > 0, Merchant cố định; Unpaid → Paid → Withdrawn. Không sửa/xóa/hủy hoặc thanh toán trùng. Chỉ Merchant sở hữu được rút toàn bộ tiền thực thu một lần, phí dịch vụ 0%, gas bằng ETH do người gửi trả.
    * **Token/NFT (BPG-6):** MyUSD ERC-20 thử nghiệm; balance và allowance phải đủ, transferFrom đúng số tiền phải trả, không thu allowance dư. Giảm 10% nếu đã sở hữu NFT trước thanh toán, không cộng dồn; Round Half Up đến 2 chữ số thập phân. Mint một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD.
    * **Frontend/Web3.py (BPG-7):** MetaMask ký giao dịch; không thu private key/seed phrase. Dashboard tạo hóa đơn có tổng mặt hàng khớp số tiền, link/QR dẫn đến Checkout. Blockchain là nguồn chính; Web3.py xác minh giao dịch thành công trước khi ứng dụng cập nhật Paid; phân biệt trạng thái giao dịch và hóa đơn.
    * **IPFS/RBAC (BPG-8):** Invoice JSON, Merchant Profile, Receipt PDF liên kết đúng CID. Backend tự động tạo một biên lai chính thức sau thanh toán thành công, có giá gốc, chiết khấu, số thực trả, transaction hash; mã hóa trước upload. Lỗi IPFS không đảo ngược thanh toán. Checkout được đọc dữ liệu công khai cần thiết; tài liệu riêng tư yêu cầu xác minh chữ ký ví và quyền theo tài nguyên.
    * **Giao tiếp giữa các module cần thống nhất:** ABI, contract addresses, hàm createInvoice/payInvoice/withdrawFunds, dữ liệu đọc hóa đơn và số phải trả, event InvoicePaid, schema Invoice/Receipt/Profile, CID mapping, API xác thực và truy xuất tài liệu. Thiết kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
    * **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
    * **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.
    
    Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
    # EPIC-01 | Smart Contract & Payment Core
    
    ## Mục tiêu
    
    Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.
    
    ## Mô tả
    
    Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.
    
    ## Phạm vi (4 User Stories)
    
    * US-01: Create Invoice – Tạo hóa đơn.
    * US-02: Pay Invoice – Thanh toán hóa đơn.
    * US-03: Withdraw Funds – Rút tiền.
    * US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.
    
    ## Hoàn thành khi
    
    Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
    * **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
    * **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
    * **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
    * **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
    * **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
    * **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
    * **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
    * **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
    * **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
    * **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
    * BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
    * BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
    * BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
    * Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.
    
    ✓ • 254ms

## Activity

    $ Get-ChildItem -LiteralPath docs/local/requirements,docs/local/dependencies -File | Get-FileHash -Algorithm SHA256 | Select-Object Path,Hash | ConvertTo-Json
    [
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\requirements\\EPIC-03.md",
            "Hash":  "ED9D021FE4D4D257237EBBDFF6895569F4A3060CD33353B47E7CEA8C34FC4178"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\requirements\\US09-BPG-15.md",
            "Hash":  "6792C4FE06ABC1EFD2D4C1FE7AEEB0292EB13C240AC85FC70DF775A9D6736554"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\requirements\\US10-BPG-16.md",
            "Hash":  "A23C073BA69129E5A7970815A32E2965DCBB090BD52EB4AA72B7B7D22675F89B"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\requirements\\US11-BPG-17.md",
            "Hash":  "836839A4F3169AD12C9D1A7C316F38F7287BF82C4AF1F5DB4D5F42988ED8EA32"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\requirements\\US12-BPG-18.md",
            "Hash":  "01DF1C9C1ADD2E330B54A0ECF15843CF3410ADB6E4A8D2A2F82268D3899DFB85"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\dependencies\\BPG-31.md",
            "Hash":  "0D08E1B49622C4433E1836ADEB7BC99C20FFE8375E2912307A9A02BBC29F3210"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\dependencies\\EPIC-01.md",
            "Hash":  "BE5A0EA57C0740042B9391BE5C6A7FBFA2764288CAAC109B996AAAF517670DC7"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\dependencies\\EPIC-02.md",
            "Hash":  "ECE14E9EED0ECBD9463E3C3AEFC443986B0BF0B8B65F222AA0372F69CBBB63B6"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\dependencies\\EPIC-04.md",
            "Hash":  "E6011A7D49713E330524D9299B1F7F48824EA6D701ABB61FD82F00E132498639"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\dependencies\\EPIC-05.md",
            "Hash":  "FCF469760BBD97B619CFD91EDAC7584DB6D63079652DC052CCB73CCF33C815BF"
        },
        {
            "Path":  "D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\docs\\local\\dependencies\\EPIC-06.md",
            "Hash":  "A3117D8EB3E9EAED85191188ABA6C19D9151AF660B52C442018E9D7E011A8FF9"
        }
    ]
    ✓ • 465ms

## Activity

    file changes: Completed · 4 changes
    Add: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\integration-contracts.md
    # Phase 3 — Integration Contracts
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-INT / Hợp đồng tích hợp ở mức ngữ nghĩa |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Đầu mối tích hợp EPIC-01–04 theo BPG-31; cá nhân TBD |
    | Nguồn / upstream | [Danh mục 11 nguồn](../business-rules.md#1-căn-cứ-và-cách-đọc), snapshot không ghi version |
    | Change log | 0.1: inventory interface, dữ liệu và khoảng trống; chưa chốt wire contract |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). BPG-31 DoD03 yêu cầu giao diện đủ để phát triển độc lập; tài liệu hiện chỉ xác nhận ngữ nghĩa có căn cứ. Không có ABI, OpenAPI hoặc JSON Schema được nhóm duyệt trong nguồn.
    
    ## 1. Network, RPC và artifacts
    
    | Hạng mục | Trạng thái / trách nhiệm |
    |---|---|
    | Network | Confirmed: Ethereum Sepolia (EPIC-01 BR01); giá trị chain ID cấu hình và explorer base URL chưa được nguồn bàn giao, TBD |
    | RPC | Confirmed: Web3.py đọc qua Ethereum RPC (BPG-17); URL/provider/transport/credentials/quota TBD, BPG-31/32 |
    | PaymentGateway | ABI + Contract Address + phiên bản deployment TBD; EPIC-01, BPG-5 |
    | MyUSD / Loyalty NFT | ABI + Contract Address + decimals/thông số thực tế TBD; EPIC-02, BPG-11/13 |
    | Interface versioning | Version ABI/API/schema, vị trí artifact, người duyệt và cách cập nhật TBD; BPG-31 DoD04 |
    
    Không có địa chỉ/endpoint giả dùng như artifact thật. Các thông số 18 decimals, 10 triệu token, 10.000 MYUSD/ví, Pinata/AES-256-GCM chỉ là Proposed trong BPG-31.
    
    ## 2. Input/Output giữa Epic — Confirmed về nội dung
    
    | Producer → consumer | Input / output nghiệp vụ | Jira / nguồn |
    |---|---|---|
    | 03 → 01 | Ý định tạo: Order ID, tổng tiền hợp lệ, ví Merchant ký; pay: tham chiếu invoice và ví Customer; withdraw: invoice và ví Merchant | EPIC-03 output B; BPG-2–4/15–16. Đây không phải danh sách ABI parameters |
    | 01 → 03 | invoiceId, Order ID, Merchant, giá gốc, trạng thái; số phải trả, kết quả payment/withdraw; ABI/address/Event | EPIC-01 output A/B; BPG-2–5 |
    | 02 → 03 | ABI/address token/NFT, balance/allowance/NFT ownership, tiền do contract quyết định, NFT nhận được | EPIC-02 output B; BPG-11–14 |
    | 03 → 02/01 | Customer approve đúng PaymentGateway khi allowance thiếu; pay theo giá contract | BPG-12/16; không gọi transferFrom từ UI thay Gateway |
    | 03 → 04 | Order ID, items/số lượng/đơn giá/tổng; invoiceId/Merchant để mapping; payment đã xác minh gồm invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, tx hash | EPIC-03 output B; BPG-19/20 |
    | 04 → 03 | CID/tham chiếu, dữ liệu công khai được phép, trạng thái có/không Receipt, tài liệu theo quyền, lịch sử Customer và lỗi | EPIC-04 output B; BPG-19–22 |
    | 03 → 05/06 | DApp/API, luồng demo, dữ liệu và minh chứng tx/trạng thái/lỗi, không secret | EPIC-03 output B; EPIC-05/06 |
    
    ## 3. Smart Contract Functions và Events
    
    | Interface được nguồn xác nhận | Input/output ngữ nghĩa | ABI và điểm TBD |
    |---|---|---|
    | createInvoice() | Tạo invoice theo Order ID/tổng tiền/ví Merchant; đọc lại invoiceId, Unpaid | Tham số, kiểu, return, cách lấy ID qua dữ liệu hoặc Event; BPG-2/15 |
    | payInvoice() | Thanh toán invoice tồn tại Unpaid bằng MyUSD; kết quả Paid, Customer, thực thu, hash và InvoicePaid | Tham số/return/revert; tích hợp discount/mint; BPG-3/12–14/16 |
    | withdrawFunds() | Merchant sở hữu rút toàn bộ thực thu một lần sau Paid; đọc Withdrawn, còn rút 0 | Tham số/return/revert; Event tên cụ thể không bắt buộc; BPG-4/15 |
    | Đọc invoice và số phải trả | invoiceId; giá gốc, Merchant/Order ID/trạng thái; giá theo Customer/NFT | Tên hàm, kiểu ID, enum encoding, quote theo ví, Customer/discount thực tế lấy ở đâu; BPG-5/14/16 |
    | ERC-20 balanceOf, allowance, approve, transferFrom | Đọc token/owner/spender; UI approve PaymentGateway; Gateway thu đúng tiền | ABI/types/units, giá trị approve nhóm thống nhất; BPG-11/12 |
    | Kiểm tra NFT và mint | Đọc sở hữu hợp lệ, mint theo thực trả >100 | Interface cụ thể, mint/ownership, cách lấy tokenId; BPG-13/14; không thêm tên hàm bắt buộc |
    | InvoicePaid | Bằng chứng payment đúng contract/invoiceId kèm receipt thành công | Signature, indexed fields, kiểu trường/topics và version TBD; BPG-3/17 |
    
    Các tên có dấu () mô tả nghiệp vụ theo nguồn, không khẳng định hàm không tham số. Không bắt buộc thêm InvoiceCreated/Withdrawn Event. Trường Receipt không có trong InvoicePaid phải đọc từ on-chain tương ứng (EPIC-01 output B); vị trí và cách giữ dữ liệu lịch sử cần chốt Q-03.
    
    ## 4. API Request/Response
    
    Các dòng sau là **Confirmed về nhu cầu dữ liệu**, không phải endpoint/schema wire đã chốt. Method/path, status HTTP, tên field, kiểu/required/null, pagination và lỗi code chưa có trong nguồn. Không thêm pagination vào MVP.
    
    | Giao tiếp | Request ngữ nghĩa | Response ngữ nghĩa / lỗi nguồn |
    |---|---|---|
    | UI → Payment API: đọc invoice | Tham chiếu invoice; ngữ cảnh Customer nếu đọc giá theo NFT | Dữ liệu invoice/trạng thái từ chain, giá phải trả theo contract; không tồn tại/RPC lỗi (BPG-16–18) |
    | UI → Payment API: theo dõi kết quả | Tx hash khi đã có và tham chiếu invoice; cách gửi/query TBD | Pending hoặc kết quả xác minh, invoice state và hash; failed/wrong contract/invoice không được Paid (BPG-17/18) |
    | UI → Document module: Invoice/Profile upload | Dữ liệu Invoice/Profile, ví và bằng chứng quyền theo giao thức TBD | CID/tham chiếu mapping đúng hoặc lỗi upload/permission (BPG-19/22) |
    | Payment verifier → Receipt module | Payment đã xác minh tại §5 | Kết quả có/không Receipt và tham chiếu/CID hoặc lỗi; cơ chế gọi/ack TBD (BPG-17 AC04; BPG-20) |
    | UI → Document module: đọc công khai | Tham chiếu invoice/Merchant | Chỉ thông tin được phép trước trả tiền, không cấp plaintext riêng tư (BPG-31) |
    | UI ↔ Document module: xác thực và xem/tải/lịch sử | Bằng chứng ký ví, tài nguyên; giao thức challenge/nonce TBD | Nội dung được phép/Receipt PDF/lịch sử Customer; permission denied, thiếu CID/file, tải lỗi (BPG-21/22) |
    
    Không suy diễn request từ browser là payment đã xác minh. Payment API xác minh; Document module xác thực nguồn bàn giao nội bộ và quyền truy xuất theo interface cần thống nhất Q-04/08. UI không nhận khóa giải mã công khai.
    
    ## 5. Data Schema — từ điển dữ liệu, chưa phải JSON Schema
    
    | Nhóm | Nội dung bắt buộc về mặt nghiệp vụ theo nguồn | Chưa thống nhất |
    |---|---|---|
    | Invoice on-chain | invoiceId, Order ID, Merchant, tiền gốc, trạng thái; BPG-2 | ABI/types/encoding/read interface |
    | Digital Invoice | Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng; tham chiếu invoiceId/Merchant để link CID; EPIC-03 output B, BPG-19 | Tên thuộc tính item, kiểu tiền/số lượng, required/null, thời điểm upload/mapping |
    | Giá / quote | Giá gốc, discount, số phải trả theo contract và ví Customer; BPG-14/16 | Discount biểu diễn tỷ lệ hay số tiền hoặc cả hai, units/rounding mapping |
    | Payment đã xác minh | invoiceId, Merchant, Customer thực trả, giá gốc, discount, số thực trả, transaction hash; EPIC-03 output B | Wire types, nguồn từng field, version và định danh chống trùng; không lấy quote hiện tại thay giá trị lúc trả |
    | Receipt | PDF tối thiểu invoiceId, giá gốc, discount, thực trả, hash; Receipt CID liên kết đúng invoice; BPG-20 | Interface metadata/schema, mapping và cơ chế giữ một bản chính thức |
    | Merchant Profile | Nhận diện Merchant, chính sách hoàn tiền; Profile CID; BPG-19 | Fields chi tiết và phân loại công khai/nhạy cảm; chính sách không thêm nghiệp vụ refund |
    | CID mapping | Invoice CID, Receipt CID, Profile CID đúng invoiceId/Merchant; EPIC-04 BR01 | Nơi lưu, quyền cập nhật, tính nhất quán; không mặc định on-chain |
    | Trạng thái | Invoice: Unpaid/Paid/Withdrawn; tx: Pending/thành công/thất bại hoặc từ chối; Receipt: có/không | Enum wire và trạng thái chưa đọc được; không phát minh Receipt lifecycle chi tiết |
    
    Không thể chốt schema máy đọc khi chưa có ID encoding, decimals, tiền theo đơn vị nhỏ nhất, định dạng địa chỉ/hash, nullability và error envelope. Round Half Up 2 chữ số là Confirmed; token 18 decimals chỉ Proposed. Tổng mặt hàng phải khớp invoice (BPG-15 AC01); quy tắc đầu vào chi tiết đang On Hold không được tự bổ sung.
    
    ## 6. Xác minh và chống trùng
    
    **Confirmed:** BPG-17 AC02–04 yêu cầu receipt/log InvoicePaid đúng contract, đúng invoiceId và giao dịch thành công; pending/failed/sai contract không Paid. Invoice state đọc lại on-chain; dữ liệu đã xác minh mới chuyển Receipt. BPG-20 yêu cầu một Receipt chính thức; EPIC-04 BR02 tách lỗi IPFS khỏi payment.
    
    **TBD:** cách đối chiếu receipt/log/transaction, nơi lưu tiến độ xử lý/chống trùng, định danh event, ranh giới retry/ack khi listener restart hoặc PDF/upload lỗi, cách bảo đảm dữ liệu gắn deployment/network. Các cơ chế này phục vụ AC hiện hành; không đồng nghĩa bắt buộc checkpoint/backfill/reorg nâng cao hoặc đúng 2 confirmations. Chưa chọn queue/database hoặc khóa idempotency cụ thể.
    
    ## 7. Review, validation và các vấn đề cần xác nhận
    
    Đây là danh sách câu hỏi thiết kế, **không phải BR/AC mới hoặc Implementation Plan**. Mỗi mục ở bản 0.1, trạng thái chưa giải quyết; owner là vai trò đề nghị xác nhận, cá nhân TBD.
    
    | ID / mức | Nguồn, kỳ vọng so với quan sát | Tác động / nội dung cần xác nhận | Owner / kết quả |
    |---|---|---|---|
    | Q-01 / blocker | BPG-31 DoD01/04: cần đồng thuận; nguồn chỉ nêu stack đề xuất | Nhóm chốt stack/version, owner, phiên bản interface và người duyệt; Solidity/Sepolia/MetaMask/Web3.py có căn cứ riêng, không biến toàn stack thành Confirmed | 4 thành viên / BLOCKED |
    | Q-02 / blocker | BPG-5/11/13, BPG-31 DoD03: cần ABI/deployment; chưa có artifacts | Bàn giao ABI/signatures/Event/indexed fields, invoice ID/status encoding, ba addresses, network config/RPC/explorer; môi trường theo BPG-32 chưa có nguồn | EPIC-01/02, BPG-32 / BLOCKED |
    | Q-03 / blocker | BPG-12/14/20: tiền phải khớp; chưa có quy ước wire/on-chain | Chốt decimals/units/rounding, nguồn từng field receipt, cách đọc giá và Customer tại thời điểm thanh toán, NFT interface; không dùng quote sau payment để tái tính lịch sử | EPIC-01/02/03/04 / BLOCKED |
    | Q-04 / blocker | EPIC-03/04 output C: cần API/schema sớm; nguồn chưa có wire contract | Chốt method/path, types/required/null, error codes, auth nội bộ, dữ liệu payment, Invoice/Profile/Receipt schemas, cách frontend theo dõi tx | EPIC-03/04 / BLOCKED |
    | Q-05 / major | BPG-16 AC01 đọc trực tiếp; BPG-17 flow 1 qua API; hai đường chưa phân vai | Proposed: Checkout đọc trực tiếp bằng wallet/read provider, API cấp trạng thái đã xác minh; phương án API-only cần làm rõ AC01 trước khi chọn. Chốt nguồn hiển thị khi dữ liệu tạm lệch; chi phí là hai đường cần đồng bộ | EPIC-03 / BLOCKED, cần review |
    | Q-06 / blocker | BPG-17 AC04 và BPG-20: chống trùng cả hai phía; thiếu cơ chế | Proposed: thống nhất định danh payment/event và mapping Receipt chính thức giữa hai module. Chọn nơi giữ trạng thái, ack/retry và khôi phục sau lỗi; không mặc định số retry hay queue. Tránh bỏ sót Receipt sau khi đã đánh dấu event xử lý | EPIC-03/04 / BLOCKED |
    | Q-07 / major | BPG-15/18: create/withdraw/refresh đúng chain; chưa có read/lookup interface | Chốt cách lấy invoiceId sau create, liệt kê invoice Merchant, khôi phục tx hash/status sau refresh và nhận lỗi revert; Event thêm tên cụ thể không bắt buộc | EPIC-01/03 / BLOCKED |
    | Q-08 / blocker | BPG-19–22: quyền/chống replay/mã hóa bắt buộc; chi tiết chưa bàn giao | Chốt ma trận tài nguyên/vai trò, trường công khai Checkout, challenge/signature/session/chống replay, giữ khóa, CID mapping, thứ tự upload/link Invoice. Không áp TTL 5/60 phút hoặc AES như đã duyệt | EPIC-04 phối hợp 03 / BLOCKED |
    | Q-09 / major | BPG-21 cần lịch sử tài liệu; BPG-18 hoãn lịch sử giao dịch chi tiết | Không có mâu thuẫn trực tiếp; chốt UI/owner cho lịch sử hóa đơn của Customer thực trả, xem/tải PDF; giữ search/filter/pagination ngoài MVP | EPIC-03/04 / BLOCKED, cần review |
    | Q-10 / major | BPG-31 nhắc 17 BR/100 AC; bộ nguồn có 17 BR và chỉ 16 AC EPIC-03 | Đối chiếu Story liên Epic, BPG-32 và rubric gốc khi được cung cấp; không tuyên bố kiểm đủ 100 AC hoặc DoD hoàn tất | BA/nhóm và EPIC-05/06 / BLOCKED |
    
    Đã đối chiếu ngữ nghĩa với 11 nguồn và ba tài liệu Phase 3 còn lại: PASS về phạm vi/truy vết, không có mâu thuẫn BR/AC trực tiếp được chứng minh. API/ABI/schema thực thi và readiness tích hợp vẫn BLOCKED. Không có xác nhận bên ngoài repository hay kết quả kiểm thử runtime trong lần phân tích này.
    Add: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\payment-workflow.md
    # Phase 3 — Payment Workflow
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
    | Nguồn / upstream | [11 nguồn Phase 1–2](../business-rules.md#1-căn-cứ-và-cách-đọc), không ghi version |
    | Change log | 0.1: luồng Merchant/Customer, verification, Receipt và ngoại lệ |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). Luồng dưới đây mô tả hành vi **Confirmed**; thứ tự gọi/interface chưa có trong nguồn được ghi Proposed/TBD, không phải kế hoạch triển khai. ABI/API/data dictionary dùng chung tại [integration-contracts](integration-contracts.md).
    
    ## 1. Điều kiện và trạng thái
    
    Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).
    
    Approve, createInvoice, payInvoice và withdrawFunds là các giao dịch có kết quả riêng. Approve thành công không Paid; ký ví chứng minh sở hữu tài liệu cũng không Paid. Invoice status, transaction status và tình trạng có/không Receipt được hiển thị tách biệt (BPG-17/18; EPIC-04 BR02).
    
    ## 2. Merchant — Create Invoice
    
    1. Merchant kết nối MetaMask; nhập Order ID, mặt hàng, số lượng và đơn giá. Tổng mặt hàng khớp tiền invoice, tiền >0, Order ID duy nhất trong Merchant (BPG-15 AC01; EPIC-01 BR02). Quy tắc định dạng/độ chính xác đầu vào chưa chốt, không áp giới hạn On Hold.
    2. Merchant ký createInvoice theo ABI do EPIC-01 bàn giao. UI theo dõi Pending/hash khi có; từ chối/revert/RPC xử lý tại §6.
    3. Khi giao dịch thành công, đọc lại invoiceId, Merchant, tiền và Unpaid từ chain; Dashboard tạo link **hoặc** QR mở đúng Checkout (BPG-15 AC02–03). Cách lấy ID/read interface TBD Q-02/07.
    4. Cung cấp dữ liệu Digital Invoice và invoiceId/Merchant cho EPIC-04 upload/map CID (EPIC-03 output B; BPG-19). **TBD Q-08:** thứ tự upload trước/sau giao dịch và xử lý mapping dở dang; không có căn cứ bắt contract chờ IPFS. Merchant Profile do EPIC-04 quản lý, EPIC-03 tích hợp upload/truy xuất theo interface.
    
    ## 3. Customer — Connect Wallet, Approve, Payment
    
    1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
    2. Kết nối MetaMask trên mạng phù hợp; đọc balance, allowance và NFT hợp lệ; lấy giá gốc, discount, số phải trả do contract xác định cho Customer (EPIC-02 BR02/04; BPG-16). NFT có trước payment giảm 10% một lần, Round Half Up 2 chữ số; UI không quyết định tiền thực thu.
    3. Nếu allowance thiếu, Customer ký approve MyUSD cho đúng PaymentGateway; theo dõi kết quả rồi đọc lại allowance. Nếu đủ thì không cần approve. Giá trị approve cụ thể TBD; contract không thu phần allowance dư (BPG-12).
    4. Customer ký payInvoice. Gateway kiểm tra invoice Unpaid và balance/allowance đủ, thu đúng thực trả, áp dụng ưu đãi và mint theo EPIC-01/02: một NFT mỗi invoice thành công có số thực trả >100 MYUSD; bằng/dưới ngưỡng không mint (BPG-3/12–14).
    5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
    6. Chỉ sau xác minh mới chuyển payment cho Receipt module; không chờ IPFS để xác nhận payment. Việc đọc trực tiếp/API phối hợp **Proposed**, xem Q-05.
    
    ```mermaid
    sequenceDiagram
      actor C as Customer
      participant UI as Checkout - EPIC-03
      participant W as MetaMask
      participant P as Sepolia PaymentGateway
      participant T as MyUSD / NFT - EPIC-02
      participant V as Web3.py API / Listener
      participant D as Receipt / Documents - EPIC-04
      participant I as IPFS
      C->>UI: Mo link / QR invoice
      UI->>P: Doc invoice truc tiep qua RPC
      P-->>UI: Invoice / trang thai
      C->>W: Ket noi vi
      UI->>P: Doc gia theo Customer
      UI->>T: Doc balance / allowance / NFT
      P-->>UI: Gia goc / discount / so phai tra
      alt Allowance chua du
        UI->>W: Yeu cau ky approve PaymentGateway
        W->>T: Gui approve
        T-->>UI: Ket qua qua receipt / doc lai allowance
      end
      UI->>W: Yeu cau ky payInvoice
      alt Tu choi ky
        W-->>UI: Tu choi - khong xac nhan Paid
      else Gui giao dich
        W->>P: payInvoice qua RPC
        W-->>UI: Tx hash / Pending
        alt Revert
          P-->>V: Receipt that bai
          V-->>UI: Loi - khong xac nhan Paid
        else Thanh cong
          P->>T: Thu dung MyUSD / NFT theo quy tac
          P-->>V: Receipt / InvoicePaid qua RPC
          V->>V: Xac minh contract / invoiceId / thanh cong
          V->>P: Doc du lieu on-chain can bo sung
          V-->>UI: Payment da xac minh / trang thai chain
          V->>D: Payment da xac minh - giao thuc TBD
          D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
          D->>I: Upload PDF da ma hoa
          alt Upload thanh cong
            I-->>D: Receipt CID
            D-->>UI: Co Receipt / tham chieu theo quyen
          else IPFS loi
            I-->>D: Loi upload
            D-->>UI: Chua co Receipt / loi tai lieu
            Note over UI,D: Ket qua payment khong bi dao nguoc
          end
        end
      end
    ```
    
    Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).
    
    ## 4. Merchant — Withdraw
    
    Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.
    
    ```mermaid
    sequenceDiagram
      actor M as Merchant
      participant UI as Dashboard - EPIC-03
      participant W as MetaMask
      participant P as PaymentGateway - EPIC-01
      participant D as Documents - EPIC-04
      M->>UI: Nhap Order ID / items / quantity / price
      UI->>UI: Tinh tong va kiem tra khop invoice
      UI->>W: Ky createInvoice theo ABI TBD
      W->>P: Gui createInvoice qua RPC
      UI->>P: Xac minh giao dich / doc lai invoice
      P-->>UI: invoiceId / Merchant / tien / Unpaid
      UI-->>M: Link hoac QR dung Checkout
      UI->>D: Digital Invoice / invoiceId / Merchant
      Note over UI,D: Thu tu upload va mapping can chot Q-08
      Note over M,P: Customer thanh toan thanh cong theo luong tren
      M->>UI: Yeu cau rut
      UI->>P: Doc trang thai / Merchant so huu
      P-->>UI: Paid / dieu kien rut
      UI->>W: Ky withdrawFunds
      W->>P: Gui withdrawFunds qua RPC
      P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
      UI-->>M: Ket qua / hash / explorer
    ```
    
    Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).
    
    ## 5. Payment Verification, Receipt và IPFS
    
    - **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
    - **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20).
    - **TBD Q-06:** cùng một Event xử lý lại, restart hoặc upload lỗi cần thống nhất định danh và ranh giới chống trùng/khôi phục giữa hai module. Không tuyên bố exactly-once delivery hoặc chọn kho lưu khi chưa có quyết định.
    - **Confirmed — truy xuất:** UI gửi tham chiếu tài nguyên và tham gia xác minh chữ ký ví; EPIC-04 chống replay, kiểm vai trò/quan hệ, giải mã và chỉ trả tài liệu cho người có quyền. Customer lịch sử là ví thực tế thanh toán; Merchant quyền theo tài nguyên (BPG-21/22). Ma trận cụ thể và cơ chế ký/challenge TBD Q-08/09.
    
    ## 6. Transaction Status và Exception Handling
    
    | Tình huống | Hành vi có căn cứ / giới hạn |
    |---|---|
    | Chưa ký hoặc bị từ chối | Báo từ chối; hash chỉ khi có; không tự Paid (BPG-16 AC03–04, BPG-18 AC03) |
    | Sai mạng | Báo lỗi rõ, không xác nhận Paid; hướng dẫn/switch-network cụ thể TBD (BPG-16 AC04) |
    | Pending approve/create/pay/withdraw | Hiển thị giao dịch Pending tách invoice status; Pending không Paid (BPG-18 AC01) |
    | Approve thành công | Đọc lại allowance, tiếp tục pay khi đáp ứng; invoice chưa thành Paid từ approve (BPG-12/16) |
    | Thiếu MyUSD/allowance hoặc gas, revert | Không ghi nhận Paid từ giao dịch lỗi; hiển thị nguyên nhân dễ hiểu; MyUSD dùng trả invoice, ETH dùng gas (BPG-12/16/18; EPIC-01 BR04) |
    | Invoice không tồn tại/đã Paid hoặc Withdrawn | Không cho thanh toán; đọc lại trạng thái; không thanh toán lặp (BPG-16 AC02; EPIC-01 BR03) |
    | Sai ví rút hoặc chưa Paid/đã rút | Báo quyền/điều kiện không hợp lệ; contract không cho rút trái BR05 (BPG-15 AC04; BPG-4) |
    | RPC lỗi, receipt chưa đọc được | Thông báo RPC, chưa đủ căn cứ xác nhận kết quả; không suy diễn thành Paid hoặc on-chain failed (BPG-17 AC03; BPG-18 AC03) |
    | Receipt failed hoặc Event không đúng contract/invoice | Không công nhận payment đó, không kích hoạt Receipt; trạng thái invoice đọc lại chain, không dùng tx lỗi ghi đè payment hợp lệ khác (BPG-17 AC02–03) |
    | Event lặp | Không tạo hành động/Receipt trùng; cơ chế TBD Q-06 (BPG-17 AC04; BPG-20) |
    | IPFS upload/retrieve lỗi, thiếu CID/file | Báo lỗi tài liệu/có hoặc chưa có Receipt; không đảo payment, không yêu cầu thanh toán lại; phục hồi kỹ thuật TBD (BPG-20/21) |
    | Truy cập tài liệu không hợp lệ | EPIC-04 từ chối, UI báo permission denied; không trả dữ liệu/khóa riêng tư (BPG-22) |
    | Refresh | Đọc lại trạng thái on-chain và bằng chứng tx khi có; không tự gửi pay lần nữa; lookup/hash persistence TBD Q-07 (BPG-18 AC04) |
    
    Không bổ sung lifecycle tx dropped/replaced nâng cao, ngưỡng confirmations cố định hoặc Receipt status chi tiết. Chưa có error code/HTTP status được duyệt; bảng là hành vi nguồn, không phải enum wire mới.
    
    ## 7. Validation
    
    PASS về nội dung thiết kế: create/link/withdraw ↔ BPG-15 AC01–04; checkout/wallet/payment ↔ BPG-16 AC01–04; verification/idempotency ↔ BPG-17 AC01–04; trạng thái/lỗi/refresh ↔ BPG-18 AC01–04. Receipt/CID/quyền giữ owner EPIC-04 và money/NFT giữ owner EPIC-01/02, nhất quán ba file còn lại.
    
    BLOCKED về interface thực tế: Q-02–Q-09 tại [review register](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa chạy demo, kiểm thử contract/API hoặc xác nhận thứ tự nội bộ contract. Không biến sơ đồ thành bằng chứng implementation hay nghiệm thu AC.
    Add: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\system-architecture.md
    # Phase 3 — System Architecture
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-ARCH / Kiến trúc EPIC-03 và ranh giới tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò kiến trúc EPIC-03; cá nhân TBD |
    | Nguồn / upstream | Toàn bộ 11 file được liệt kê tại [business-rules](../business-rules.md) §1; nguồn không ghi version |
    | Change log | 0.1: kiến trúc logic và dependencies theo BR/AC hiện hành |
    
    Confirmed/Proposed/TBD theo [quy ước](../business-rules.md#1-căn-cứ-và-cách-đọc). Đây là thiết kế theo nguồn, chưa xác minh hệ thống đang chạy hoặc deployment.
    
    ## 1. Tech Stack
    
    | Thành phần | Confirmed theo nguồn | Proposed trong BPG-31 | Chưa thống nhất / TBD |
    |---|---|---|---|
    | Network / contract | Ethereum Sepolia; PaymentGateway bằng Solidity (EPIC-01 mục tiêu); MyUSD ERC-20, Loyalty ERC-721 (EPIC-02) | Hardhat, OpenZeppelin | Version, build/deployment tooling, ABI, addresses |
    | Frontend / ví | DApp Dashboard/Checkout; MetaMask ký (EPIC-03 BR01) | React, Vite, ethers.js | Nhóm chấp thuận, versions, URL và cấu hình |
    | Payment backend | Web3.py, Python theo công nghệ Web3.py của BPG-17 | FastAPI | Framework API, versions, RPC provider/URL, hosting |
    | Documents / IPFS | IPFS, Invoice JSON, Receipt PDF, mã hóa và RBAC (EPIC-04) | Pinata, AES-256-GCM | PDF tooling, pinning/gateway, khóa và mapping storage |
    | Token config | MyUSD thử nghiệm; Round Half Up 2 chữ số (EPIC-02) | 18 decimals; supply 10 triệu; cấp 10.000 MYUSD/ví | Token decimals/supply/cấp thử nghiệm thực tế |
    
    Không suy diễn decimals của token bằng độ chính xác làm tròn giá. Solidity được nêu trong EPIC-01; toàn bộ gói stack BPG-31 vẫn chưa có bằng chứng bốn thành viên chấp thuận (DoD01). Không chọn thêm database, queue hoặc cơ chế hosting.
    
    ## 2. Kiến trúc logic
    
    Sơ đồ thể hiện trách nhiệm **Confirmed** theo EPIC-01–04/BPG-31, không thể hiện stack hay deployment đã được phê duyệt. Giao thức nội bộ/API chi tiết còn TBD.
    
    ```mermaid
    flowchart LR
      M[Merchant] --> UI
      C[Customer] --> UI
      subgraph E3[EPIC-03 - BPG-7]
        UI[Dashboard / Checkout]
        API[Web3.py Payment API]
        L[InvoicePaid Listener / verifier]
      end
      W[MetaMask]
      R[Sepolia RPC - provider TBD]
      subgraph CH[Sepolia]
        P[PaymentGateway - EPIC-01]
        T[MyUSD ERC-20 - EPIC-02]
        N[Loyalty NFT - EPIC-02]
      end
      subgraph E4[EPIC-04 - BPG-8]
        D[Document Interface / RBAC / encryption]
        PDF[Receipt PDF]
        MAP[CID mapping - storage TBD]
        I[IPFS]
      end
      UI -->|yeu cau ky| W
      W -->|gui giao dich qua provider| R
      UI -->|doc truc tiep - BPG-16 AC01| R
      UI -->|doc invoice / trang thai| API
      API -->|doc on-chain| R
      L -->|receipt / logs| R
      R --> P
      P -->|transferFrom| T
      P -->|kiem tra NFT / mint| N
      UI -->|Invoice / Profile / xem tai theo quyen| D
      L -->|payment da xac minh| PDF
      PDF --> D
      D --> MAP
      D -->|upload / retrieve| I
    ```
    
    UI có đường đọc trực tiếp theo BPG-16 AC01 và Payment API theo BPG-17 AC01. Cách điều phối hai đường là **Proposed** ở Q-05, không tự loại bỏ một AC. Blockchain là nguồn chính ở cả hai đường.
    
    ## 3. Vai trò và ranh giới
    
    | Thành phần / owner | Trách nhiệm Confirmed | Ranh giới |
    |---|---|---|
    | Dashboard, Checkout / EPIC-03 | Nhập/tính tổng mặt hàng, link/QR, wallet, approve/pay/withdraw, trạng thái/lỗi, tích hợp tài liệu; BPG-15/16/18 | Không tự quyết định discount, Paid hoặc quyền tài liệu |
    | MetaMask / ví người dùng | Ký giao dịch; ký chứng minh quyền ví khi truy xuất tài liệu; EPIC-03 BR01, BPG-22 | EPIC-03 không thu khóa/seed; ký thông điệp không đồng nghĩa thanh toán |
    | PaymentGateway / EPIC-01 | Vòng đời hóa đơn, quyền rút, thu đúng tiền, trả dữ liệu và InvoicePaid; BPG-2–5 | Contract thực thi invariant; UI chỉ phản ánh |
    | MyUSD, Loyalty / EPIC-02 phối hợp EPIC-01 | Balance/allowance, transferFrom, ưu đãi và mint; BPG-11–14 | Frontend đọc/approve, không mint hoặc tự tính số thu thay contract |
    | Payment API, verifier/listener / EPIC-03 | Đọc blockchain, xác minh đúng contract/invoiceId/thành công, dữ liệu payment đã xác minh và chống trùng; BPG-17 | Không sở hữu module tạo PDF, khóa mã hóa hoặc CID mapping |
    | Document Interface / EPIC-04 | Invoice/Profile upload, Receipt, CID, lịch sử Customer, kiểm quyền, ký ví/chống replay, mã hóa/giải mã; BPG-19–22 | CID không chứng minh quyền; không quyết định Paid |
    | EPIC-05 / BPG-9 | Kiểm thử tích hợp, bảo mật và bằng chứng BPG-23–26 | Không thay đổi BR/AC để đáp ứng thiết kế |
    | EPIC-06 / BPG-10 | Báo cáo, slide, demo và minh chứng BPG-27–30 | BPG-31 là thiết kế đầu dự án, không thay báo cáo US-21 |
    
    ## 4. Dependencies và trust boundaries
    
    | Quan hệ | Đầu vào cần bàn giao | Ảnh hưởng khi thiếu |
    |---|---|---|
    | EPIC-01 → 03 | ABI/address, invoice/status/read-price interface, InvoicePaid; BPG-2–5 | Chưa tích hợp contract thực |
    | EPIC-02 → 01/03 | Token/NFT ABI/address, decimals, quy ước tiền/NFT; BPG-11–14 | Chưa bảo đảm approve/giá hiển thị khớp chain |
    | EPIC-03 → 04 | Invoice data và payment đã xác minh; BPG-15/17 | Chưa tạo/link tài liệu và Receipt đúng |
    | EPIC-04 → 03 | Document API/schema, ma trận quyền, ký ví/CID; BPG-19–22 | Chưa tích hợp xem/tải/lịch sử tài liệu |
    | EPIC-03 → 05/06 | DApp/API và bằng chứng hash/trạng thái/lỗi | Chưa kiểm thử/demo thực tế |
    | BPG-31 / BPG-32 → các Epic | Đồng thuận stack/interface; môi trường BPG-32 chưa có tài liệu | Chưa chốt topology, RPC, URLs hoặc chạy thực |
    
    Browser và request là đầu vào chưa xác minh. Contract chịu trách nhiệm quyền tiền; Web3.py kiểm tra bằng chứng on-chain trước phát dữ liệu payment; Document module kiểm tra ví và quan hệ tài nguyên trước trả plaintext. RPC lỗi là chưa đọc được bằng chứng, không phải chứng cứ giao dịch thất bại. Các ranh giới này diễn giải EPIC-03 BR01–02, BPG-17 AC03 và EPIC-04 BR03–04, không bổ sung chính sách nghiệp vụ.
    
    ## 5. Chất lượng, vận hành và quyết định còn mở
    
    | Yêu cầu nguồn | Thành phần đáp ứng trong thiết kế | Giới hạn |
    |---|---|---|
    | BPG-17 AC03–04 | Verifier đúng contract/invoiceId/thành công; listener phối hợp Receipt chống trùng | Khóa chống trùng, lưu bền, retry chưa chốt Q-06 |
    | BPG-18 AC01–04 | UI tách trạng thái, hash/explorer, đọc lại khi refresh | Chưa chốt lỗi wire/API hoặc tx lookup Q-04/07 |
    | BPG-22 | Document RBAC, mã hóa và ký ví/chống replay | Ma trận quyền, challenge/session/khóa TBD Q-08 |
    | EPIC-04 BR02 | Tách kết quả payment khỏi upload IPFS | Cơ chế khôi phục lỗi tài liệu TBD, không bắt buộc retry 3 lần |
    | EPIC-05 mục hoàn thành | Bằng chứng testnet và demo mục tiêu 0 lỗi, rubric tối đa 1 | Đây không phải SLA production; không có NFR throughput/latency/SLA trong nguồn |
    
    **Proposed — phương án cần review:** giữ đường đọc trực tiếp Checkout và dùng Payment API cho kết quả đã xác minh (Q-05); phối hợp định danh xử lý payment/Receipt giữa EPIC-03/04 (Q-06). Lý do, lựa chọn cần nhóm quyết định và tác động nằm tại [integration §7](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa có quyết định kỹ thuật được chấp thuận để ghi nhận như ADR accepted.
    
    Deployment chỉ xác nhận network Sepolia theo yêu cầu. Frontend/API hosting, process listener, môi trường, secrets RPC và nơi lưu mapping đều TBD theo BPG-31/32. Không có bằng chứng service đang deployed. Đối chiếu nội dung kiến trúc với BR/AC: PASS trong phạm vi thiết kế; sẵn sàng tích hợp/triển khai: BLOCKED bởi Q-01–Q-08. Xem kết quả tổng hợp tại [business-rules §5](../business-rules.md#5-đối-chiếu-phase-3).
    Add: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\business-rules.md
    # Phase 3 — Business Rules của EPIC-03
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-BR / Tổng hợp quy tắc hiện hành |
    | Phiên bản / trạng thái | 0.1 / Draft, chờ review BPG-31 |
    | Ngày / owner | 2026-11-29 / Vai trò phân tích EPIC-03; người phụ trách TBD |
    | Upstream | Snapshot 11 file Phase 1–2 trong hai thư mục nguồn; nguồn không ghi version |
    | Change log | 0.1: tổng hợp BR/AC, phạm vi và truy vết; không tạo BR/AC mới |
    
    ## 1. Căn cứ và cách đọc
    
    **Confirmed** = được tài liệu nguồn nêu rõ, không có nghĩa đã triển khai hoặc đã kiểm thử. **Proposed** = phương án kỹ thuật chưa được nhóm chấp thuận. **TBD** = chưa có quyết định/interface đủ chi tiết. Các BR/AC dưới đây giữ nguyên ID theo từng Epic/Story, không đánh số lại.
    
    Đã đọc toàn bộ nguồn:
    
    - [EPIC-03 / BPG-7](requirements/EPIC-03.md); [US-09 / BPG-15](requirements/US09-BPG-15.md); [US-10 / BPG-16](requirements/US10-BPG-16.md); [US-11 / BPG-17](requirements/US11-BPG-17.md); [US-12 / BPG-18](requirements/US12-BPG-18.md).
    - [EPIC-01 / BPG-1](dependencies/EPIC-01.md); [EPIC-02 / BPG-6](dependencies/EPIC-02.md); [EPIC-04 / BPG-8](dependencies/EPIC-04.md); [EPIC-05 / BPG-9](dependencies/EPIC-05.md); [EPIC-06 / BPG-10](dependencies/EPIC-06.md); [BPG-31](dependencies/BPG-31.md).
    
    Jira ID lấy từ nguồn, không suy diễn URL Jira. Các file Word/Excel và Story ngoài EPIC-03 chỉ được nguồn nhắc tới, không được cung cấp trong hai thư mục; không xác nhận trực tiếp nội dung của chúng.
    
    ## 2. Quy tắc EPIC-03 và truy vết AC — Confirmed
    
    | Nguồn | Quy tắc / hành vi theo nguồn | Tác động thiết kế |
    |---|---|---|
    | EPIC-03 BR01; BPG-16 AC03 | MetaMask kết nối và ký; không thu Private Key/Seed Phrase | UI yêu cầu ví ký, không nhận secret |
    | EPIC-03 BR02; BPG-17 AC01–03 | Blockchain là nguồn chính; Web3.py chỉ đồng bộ Paid sau xác minh giao dịch thành công, đúng contract/invoiceId | Không xác nhận bằng thao tác UI hoặc tx hash đơn lẻ |
    | BPG-15 AC01 | Merchant nhập Order ID, mặt hàng, số lượng, đơn giá; tổng số lượng × đơn giá khớp số tiền hóa đơn | Kiểm tra tổng trước createInvoice; quy ước biểu diễn tiền còn TBD |
    | BPG-15 AC02–03 | Link hoặc QR dẫn đúng Checkout; số tiền/trạng thái đọc từ contract | Không bắt buộc đồng thời cả link và QR |
    | BPG-15 AC04 | Chỉ ví Merchant hợp lệ rút tiền; sai quyền báo rõ | UI phản ánh quyền, contract vẫn thực thi quyền |
    | BPG-16 AC01–02 | Checkout đọc trực tiếp blockchain; chỉ hóa đơn tồn tại, Unpaid được thanh toán; số phải trả theo contract | Không lấy giá hiển thị làm quyết định thu tiền |
    | BPG-16 AC04; BPG-18 AC03 | Từ chối ký, sai mạng, thiếu số dư, revert, RPC lỗi phải có thông báo rõ; không tự gán Paid | Lỗi giao dịch tách khỏi trạng thái hóa đơn |
    | BPG-17 AC04 | Xử lý lại cùng Event không tạo biên lai/hành động trùng | Phối hợp chống trùng với EPIC-04 |
    | BPG-18 AC01–02 | Unpaid/Paid/Withdrawn tách khỏi Pending/thành công/thất bại hoặc từ chối; hash khi có và explorer | Approve thành công không đồng nghĩa invoice Paid |
    | BPG-18 AC04 | Refresh lấy lại trạng thái on-chain đúng, không thanh toán lặp | Đọc lại thay vì khôi phục Paid từ dữ liệu UI |
    
    ## 3. Quy tắc và ràng buộc liên Epic — Confirmed
    
    | Nguồn | Ràng buộc áp dụng cho EPIC-03 |
    |---|---|
    | EPIC-01 BR01–02; BPG-2/BPG-5 | Sepolia; invoiceId duy nhất; Order ID không trùng trong cùng Merchant; tiền >0; Merchant bất biến |
    | EPIC-01 BR03; BPG-2–4 | Unpaid → Paid → Withdrawn; không sửa/xóa/hủy hoặc thanh toán trùng |
    | EPIC-01 BR04–05; BPG-4 | Phí dịch vụ 0%; người gửi trả gas ETH; Merchant sở hữu rút toàn bộ MyUSD thực thu một lần sau Paid |
    | EPIC-02 BR01; BPG-11/12 | MyUSD ERC-20 thử nghiệm; balance/allowance đủ; approve đúng PaymentGateway; transferFrom chỉ lấy đúng tiền phải trả, không thu allowance dư |
    | EPIC-02 BR02/04; BPG-14 | NFT hợp lệ có trước thanh toán giảm 10%, không cộng dồn; contract quyết định tiền; Round Half Up tới hai chữ số thập phân |
    | EPIC-02 BR03; BPG-13 | Mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD được mint một NFT; bằng/dưới 100 hoặc thất bại không mint |
    | EPIC-04 BR01–02; BPG-19–21 | Invoice/Profile/Receipt mapping CID đúng; một biên lai chính thức mỗi hóa đơn Paid; IPFS lỗi không đổi kết quả thanh toán, không chặn Paid/Withdrawn |
    | EPIC-04 BR03–04; BPG-22 | Mã hóa dữ liệu nhạy cảm trước IPFS, Receipt PDF được mã hóa; không công khai khóa; quyền theo ví/vai trò/quan hệ tài nguyên, xác minh chữ ký và chống phát lại |
    | BPG-31; EPIC-04 output cho EPIC-03 | Checkout được đọc thông tin công khai cần thiết trước thanh toán; tài liệu riêng tư phải qua kiểm quyền |
    | EPIC-05, US-17–20 / BPG-23–26 | Cung cấp luồng và bằng chứng để kiểm thử BR/AC, tích cực/tiêu cực, E2E và tích hợp; không suy diễn AC chi tiết chưa có |
    | EPIC-06 BR01–02, US-21–24 / BPG-27–30 | Cung cấp minh chứng thực tế cho báo cáo/demo; định dạng Word/slide thuộc EPIC-06, không biến thành yêu cầu UI |
    
    ## 4. Phạm vi MVP và ngoài phạm vi
    
    **MVP EPIC-03 (Confirmed):** Dashboard createInvoice, link hoặc QR, đọc trạng thái và withdraw; Checkout MetaMask, đọc tiền/discount/balance/allowance/NFT và approve khi cần, payInvoice; Web3.py Payment API + InvoicePaid listener xác minh/chống trùng; hiển thị trạng thái/lỗi/hash/explorer, refresh. Tích hợp giao nhận Invoice JSON, dữ liệu thanh toán đã xác minh, lịch sử tài liệu và xem/tải theo quyền với EPIC-04 (EPIC-03 output A–C; BPG-15–22).
    
    Receipt PDF, IPFS, mã hóa, RBAC và mint/discount on-chain là dependency MVP do Epic chủ quản thực hiện, không chuyển sang EPIC-03. Lịch sử hóa đơn Customer phục vụ truy xuất tài liệu (BPG-21) vẫn cần tích hợp; không đồng nhất với lịch sử giao dịch chi tiết đang On Hold của BPG-18.
    
    **Ngoài MVP / On Hold theo nguồn:** tìm kiếm/lọc/phân trang, tải QR PNG, thống kê nâng cao (BPG-15); tối ưu Checkout nâng cao (BPG-16); bắt buộc đúng 2 confirmations, checkpoint/backfill/reorg nâng cao (BPG-17); lịch sử giao dịch chi tiết, phí gas trên UI, dropped/replaced nâng cao (BPG-18). Không áp đặt giới hạn Order ID/số tiền/độ chính xác đang hoãn, cấm Merchant tự trả, rút từng phần/hàng loạt, refund/tranh chấp/escrow, mainnet/fiat/tiền thật (EPIC-01). Không thêm faucet/burn, soulbound/marketplace, ưu đãi tùy chỉnh (EPIC-02). Không bắt buộc retry IPFS đúng 3 lần, Receipt status chi tiết, TTL nonce/session cố định, xoay khóa nâng cao (EPIC-04). Không thêm số lượng test/diễn tập, CI/CD nâng cao, số sơ đồ/slide hoặc chuẩn định dạng đang hoãn (EPIC-05/06).
    
    ## 5. Đối chiếu Phase 3
    
    | Kiểm tra | Kết quả / giới hạn |
    |---|---|
    | BPG-15 AC01–04 | PASS về truy vết thiết kế: §2; [kiến trúc](architecture/system-architecture.md) §3; [workflow](architecture/payment-workflow.md) §2/4 |
    | BPG-16 AC01–04 | PASS về truy vết thiết kế: §2; workflow §3/6 |
    | BPG-17 AC01–04 | PASS về truy vết thiết kế: §2; [integration](architecture/integration-contracts.md) §2–6; workflow §3/5 |
    | BPG-18 AC01–04 | PASS về truy vết thiết kế: §2; workflow §6 |
    | Ranh giới, tiền, trạng thái, IPFS giữa 4 file | PASS về đối chiếu nội dung: cùng nguồn on-chain, cùng owner và không lấy IPFS làm điều kiện Paid |
    | ABI/API/schema/quyền triển khai cụ thể | BLOCKED: thiếu bàn giao; danh sách Q-01–Q-10 tại integration §7 |
    | Xác minh implementation, testnet, toàn bộ 100 AC | N/A cho implementation; BLOCKED cho 100 AC: chỉ có 16 AC Story EPIC-03 trong bộ nguồn |
    
    Không phát hiện BR/AC hiện hành mâu thuẫn trực tiếp trong 11 file. Có điểm cần làm rõ: Checkout đọc trực tiếp so với qua API; phân chia chống trùng listener/Receipt; lịch sử tài liệu so với lịch sử giao dịch On Hold. Phân tích và phương án ở Q-05/06/09, chưa coi là quyết định nhóm. BPG-31 nhắc 17 BR/100 AC nhưng bộ nguồn này chỉ có 17 BR đánh số ở Epic và 16 AC của bốn Story; không thể chứng nhận toàn bộ AC liên Epic.
    
    Trạng thái bàn giao là **Draft có truy vết**, chưa đủ căn cứ xác nhận BPG-31 DoD01/03/04 hoặc nghiệm thu chức năng. Không sửa nguồn, không lập Implementation Plan.

## Assistant

Bốn tài liệu đã được tạo và đang được kiểm tra chéo. Tôi chưa thấy BR/AC mâu thuẫn trực tiếp trong bộ nguồn; các điểm chính cần nhóm chốt là cách phối hợp đọc trực tiếp blockchain với Payment API, dữ liệu giá tại thời điểm thanh toán, và cơ chế chống trùng/khôi phục Receipt giữa EPIC-03 và EPIC-04.

## Activity

    $ @'
        from pathlib import Path
        import hashlib,re
        root=Path('docs/local')
        expected={'requirements/EPIC-03.md':'ED9D021FE4D4D257237EBBDFF6895569F4A3060CD33353B47E7CEA8C34FC4178','requirements/US09-BPG-15.md':'6792C4FE06ABC1EFD2D4C1FE7AEEB0292EB13C240AC85FC70DF775A9D6736554','requirements/US10-BPG-16.md':'A23C073BA69129E5A7970815A32E2965DCBB090BD52EB4AA72B7B7D22675F89B','requirements/US11-BPG-17.md':'836839A4F3169AD12C9D1A7C316F38F7287BF82C4AF1F5DB4D5F42988ED8EA32','requirements/US12-BPG-18.md':'01DF1C9C1ADD2E330B54A0ECF15843CF3410ADB6E4A8D2A2F82268D3899DFB85','dependencies/BPG-31.md':'0D08E1B49622C4433E1836ADEB7BC99C20FFE8375E2912307A9A02BBC29F3210','dependencies/EPIC-01.md':'BE5A0EA57C0740042B9391BE5C6A7FBFA2764288CAAC109B996AAAF517670DC7','dependencies/EPIC-02.md':'ECE14E9EED0ECBD9463E3C3AEFC443986B0BF0B8B65F222AA0372F69CBBB63B6','dependencies/EPIC-04.md':'E6011A7D49713E330524D9299B1F7F48824EA6D701ABB61FD82F00E132498639','dependencies/EPIC-05.md':'FCF469760BBD97B619CFD91EDAC7584DB6D63079652DC052CCB73CCF33C815BF','dependencies/EPIC-06.md':'A3117D8EB3E9EAED85191188ABA6C19D9151AF660B52C442018E9D7E011A8FF9'}
        for name,digest in expected.items():
         assert hashlib.sha256((root/name).read_bytes()).hexdigest().upper()==digest,name
        print('PASS: 11 source files unchanged (SHA-256).')
        files=[root/'business-rules.md',*(root/'architecture').glob('*.md')]
        for p in files:
         s=p.read_text(encoding='utf-8')
         assert s.count('```')%2==0,p
         for link in re.findall(r'\]\(([^)]+)\)',s):
          target=link.split('#')[0]
          if target: assert (p.parent/target).exists(),(p,link)
         print(str(p)+': links and code fences PASS')
        print('Mermaid blocks:',sum(p.read_text(encoding='utf-8').count('```mermaid') for p in files))
        print('Mermaid rendering: not executed; syntax reviewed as text.')
        '@ | python -
    No Python at '"C:\Users\84352\AppData\Local\Programs\Python\Python312\python.exe'
    ✗ (1) • 402ms

## Activity

    $ git status --short; Get-ChildItem -LiteralPath docs/local/architecture -File | Select-Object Name,Length
    ?? docs/
    
    Name                     Length
    ----                     ------
    integration-contracts.md  14267
    payment-workflow.md       12377
    system-architecture.md     8488
    
    
    ✓ • 470ms

## Activity

    $ $expected = @('ED9D021FE4D4D257237EBBDFF6895569F4A3060CD33353B47E7CEA8C34FC4178','6792C4FE06ABC1EFD2D4C1FE7AEEB0292EB13C240AC85FC70DF775A9D6736554','A23C073BA69129E5A7970815A32E2965DCBB090BD52EB4AA72B7B7D22675F89B','836839A4F3169AD12C9D1A7C316F38F7287BF82C4AF1F5DB4D5F42988ED8EA32','01DF1C9C1ADD2E330B54A0ECF15843CF3410ADB6E4A8D2A2F82268D3899DFB85','0D08E1B49622C4433E1836ADEB7BC99C20FFE8375E2912307A9A02BBC29F3210','BE5A0EA57C0740042B9391BE5C6A7FBFA2764288CAAC109B996AAAF517670DC7','ECE14E9EED0ECBD9463E3C3AEFC443986B0BF0B8B65F222AA0372F69CBBB63B6','E6011A7D49713E330524D9299B1F7F48824EA6D701ABB61FD82F00E132498639','FCF469760BBD97B619CFD91EDAC7584DB6D63079652DC052CCB73CCF33C815BF','A3117D8EB3E9EAED85191188ABA6C19D9151AF660B52C442018E9D7E011A8FF9')
        $sourceFiles = @(Get-ChildItem -LiteralPath docs/local/requirements,docs/local/dependencies -File)
        foreach ($sourceFile in $sourceFiles) { if ((Get-FileHash -LiteralPath $sourceFile.FullName -Algorithm SHA256).Hash -notin $expected) { throw "Source changed: $($sourceFile.Name)" } }
        Write-Output "PASS: $($sourceFiles.Count) source SHA-256 hashes unchanged"
        $targets = @(Get-Item -LiteralPath docs/local/business-rules.md) + @(Get-ChildItem -LiteralPath docs/local/architecture -File)
        $mermaidCount = 0
        foreach ($target in $targets) {
         $content = Get-Content -LiteralPath $target.FullName -Raw -Encoding UTF8
         if (([regex]::Matches($content, '```').Count % 2) -ne 0) { throw "Unclosed fence" }
         foreach ($match in [regex]::Matches($content, '\]\(([^)]+)\)')) {
          $relative = ($match.Groups[1].Value -split '#')[0]
          if ($relative -and -not (Test-Path -LiteralPath (Join-Path $target.DirectoryName $relative))) { throw "Broken file link: $relative" }
         }
         $mermaidCount += [regex]::Matches($content, '```mermaid').Count
         Write-Output "PASS: $($target.Name) file links / fences"
        }
        Write-Output "Mermaid diagrams: $mermaidCount; rendering not executed, reviewed as text"
    PASS: 11 source SHA-256 hashes unchanged
    PASS: business-rules.md file links / fences
    PASS: integration-contracts.md file links / fences
    PASS: payment-workflow.md file links / fences
    PASS: system-architecture.md file links / fences
    Mermaid diagrams: 3; rendering not executed, reviewed as text
    ✓ • 450ms

## Assistant

Đã hoàn thành 4 tài liệu Phase 3:

- [Business Rules](docs/local/business-rules.md)
- [System Architecture](docs/local/architecture/system-architecture.md)
- [Integration Contracts](docs/local/architecture/integration-contracts.md)
- [Payment Workflow](docs/local/architecture/payment-workflow.md)

Tài liệu phân biệt **Confirmed / Proposed / TBD**, tham chiếu Jira và BR/AC hiện hành, có 3 sơ đồ Mermaid. Đã đối chiếu nội dung giữa 4 file, kiểm tra liên kết và xác nhận SHA-256 của 11 file nguồn không thay đổi. Mermaid chưa được render.

Các vấn đề cần xác nhận được tập trung thành **Q-01–Q-10** trong Integration Contracts, gồm:

- Đồng thuận tech stack, phiên bản và đầu mối phụ trách.
- ABI, addresses, RPC, interface đọc dữ liệu và Event.
- Decimals, biểu diễn tiền và dữ liệu tại thời điểm thanh toán.
- API/schema, quyền tài liệu và xác thực chữ ký ví.
- Phối hợp đọc trực tiếp blockchain với Payment API.
- Chống trùng và khôi phục Receipt khi xử lý lỗi.
- Phạm vi lịch sử hóa đơn và các tài liệu upstream còn thiếu.

Chưa phát hiện mâu thuẫn BR/AC trực tiếp trong bộ nguồn. Bản thiết kế ở trạng thái **Draft chờ review**, chưa đủ căn cứ xác nhận sẵn sàng tích hợp.

Không chỉnh source code hoặc AGENTS.md; không lập Implementation Plan, commit hay push.

## User

Generate a file named AGENTS.md that serves as a contributor guide for this repository.
Before writing, check whether AGENTS.md already exists in the current working directory. If it does, do not overwrite or modify it.
Your goal is to produce a clear, concise, and well-structured document with descriptive headings and actionable explanations for each section.
Follow the outline below, but adapt as needed — add sections if relevant, and omit those that do not apply to this project.

Document Requirements

- Title the document "Repository Guidelines".
- Use Markdown headings (#, ##, etc.) for structure.
- Keep the document concise. 200-400 words is optimal.
- Keep explanations short, direct, and specific to this repository.
- Provide examples where helpful (commands, directory paths, naming patterns).
- Maintain a professional, instructional tone.

Recommended Sections

Project Structure & Module Organization

- Outline the project structure, including where the source code, tests, and assets are located.

Build, Test, and Development Commands

- List key commands for building, testing, and running locally (e.g., npm test, make build).
- Briefly explain what each command does.

Coding Style & Naming Conventions

- Specify indentation rules, language-specific style preferences, and naming patterns.
- Include any formatting or linting tools used.

Testing Guidelines

- Identify testing frameworks and coverage requirements.
- State test naming conventions and how to run tests.

Commit & Pull Request Guidelines

- Summarize commit message conventions found in the project’s Git history.
- Outline pull request requirements (descriptions, linked issues, screenshots, etc.).

(Optional) Add other sections if relevant, such as Security & Configuration Tips, Architecture Overview, or Agent-Specific Instructions.

## Assistant

I’ll check for a root `AGENTS.md` first, then inspect the repository’s tooling and Git history to write a concise guide grounded in the project.

## Activity

    $ Test-Path -LiteralPath AGENTS.md; Get-ChildItem -Force -Name; rg --files -g '!package-lock.json' -g '!yarn.lock' -g '!node_modules/**' -g '!contracts/lib/**' -g '!contracts/node_modules/**' -g '!frontend/node_modules/**'; git log -6 --pretty=format:'%s'
    False
    .git
    backend
    contracts
    docs
    frontend
    .gitignore
    README.md
    README.md
    frontend\vite.config.js
    contracts\tsconfig.json
    frontend\src\main.jsx
    frontend\src\index.css
    contracts\test\Counter.ts
    contracts\scripts\send-op-tx.ts
    contracts\README.md
    contracts\package.json
    frontend\package.json
    frontend\index.html
    frontend\eslint.config.js
    frontend\.env.example
    frontend\README.md
    frontend\src\App.css
    frontend\src\App.jsx
    contracts\AGENTS.md
    contracts\.env.example
    contracts\hardhat.config.ts
    contracts\CLAUDE.md
    backend\requirements.txt
    frontend\src\assets\vite.svg
    frontend\src\assets\react.svg
    frontend\src\assets\hero.png
    backend\.env.example
    contracts\ignition\modules\Counter.ts
    contracts\contracts\Counter.t.sol
    contracts\contracts\Counter.sol
    backend\app\main.py
    frontend\public\icons.svg
    frontend\public\favicon.svg
    docs\local\business-rules.md
    docs\local\architecture\system-architecture.md
    docs\local\architecture\payment-workflow.md
    docs\local\architecture\integration-contracts.md
    docs\local\requirements\US12-BPG-18.md
    docs\local\dependencies\EPIC-06.md
    docs\local\dependencies\EPIC-05.md
    docs\local\requirements\US11-BPG-17.md
    docs\local\dependencies\EPIC-04.md
    docs\local\requirements\US10-BPG-16.md
    docs\local\dependencies\EPIC-02.md
    docs\local\requirements\US09-BPG-15.md
    docs\local\dependencies\EPIC-01.md
    docs\local\requirements\EPIC-03.md
    docs\local\dependencies\BPG-31.md
    Merge pull request #1 from nghiahangbobi-hub/chore/BPG-32-setup
    refactor: add content in requirement and change key name
    chore: complete set-up system
    chore: initialize repository
    ✓ • 860ms

## Activity

    $ Get-Content -LiteralPath README.md,frontend/package.json,contracts/package.json,backend/requirements.txt,backend/app/main.py,frontend/eslint.config.js,contracts/hardhat.config.ts,frontend/.env.example,backend/.env.example,contracts/.env.example,contracts/test/Counter.ts,frontend/src/App.jsx,contracts/AGENTS.md -Encoding UTF8
    # Blockchain Payment Gateway
    {
      "name": "frontend",
      "private": true,
      "version": "0.0.0",
      "type": "module",
      "scripts": {
        "dev": "vite",
        "build": "vite build",
        "lint": "eslint .",
        "preview": "vite preview"
      },
      "dependencies": {
        "react": "^19.3.1",
        "react-dom": "^19.3.1"
      },
      "devDependencies": {
        "@eslint/js": "^10.0.1",
        "@types/react": "^19.3.0",
        "@types/react-dom": "^19.3.0",
        "@vitejs/plugin-react": "^6.3.0",
        "eslint": "^10.15.0",
        "eslint-plugin-react-hooks": "^7.1.1",
        "eslint-plugin-react-refresh": "^0.5.8",
        "globals": "^17.14.0",
        "vite": "^8.4.0"
      }
    }
    {
      "name": "contracts",
      "version": "1.0.0",
      "type": "module",
      "devDependencies": {
        "@nomicfoundation/hardhat-ethers": "^4.2.2",
        "@nomicfoundation/hardhat-ignition": "^3.1.10",
        "@nomicfoundation/hardhat-toolbox-mocha-ethers": "^4.0.0",
        "@types/chai": "^5.2.3",
        "@types/chai-as-promised": "^8.0.2",
        "@types/mocha": "^10.0.10",
        "@types/node": "^22.20.7",
        "chai": "^6.3.0",
        "ethers": "^6.17.0",
        "forge-std": "github:foundry-rs/forge-std#v1.17.0",
        "hardhat": "^3.22.0",
        "mocha": "^12.0.3",
        "typescript": "~6.0.3"
      }
    }
    fastapi[standard]
    web3
    python-dotenv
    httpx
    reportlab
    cryptography
    pytest
    
    from fastapi import FastAPI
    
    app = FastAPI(title="Blockchain Payment Gateway API")
    
    @app.get("/health")
    def health():
        return {"status": "ok"}
    import js from '@eslint/js'
    import globals from 'globals'
    import reactHooks from 'eslint-plugin-react-hooks'
    import reactRefresh from 'eslint-plugin-react-refresh'
    import { defineConfig, globalIgnores } from 'eslint/config'
    
    export default defineConfig([
      globalIgnores(['dist']),
      {
        files: ['**/*.{js,jsx}'],
        extends: [
          js.configs.recommended,
          reactHooks.configs.flat.recommended,
          reactRefresh.configs.vite,
        ],
        languageOptions: {
          globals: globals.browser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
      },
    ])
    import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
    import { configVariable, defineConfig } from "hardhat/config";
    
    export default defineConfig({
      plugins: [hardhatToolboxMochaEthersPlugin],
      solidity: {
        profiles: {
          default: {
            version: "0.8.34",
          },
          production: {
            version: "0.8.34",
            settings: {
              optimizer: {
                enabled: true,
                runs: 200,
              },
            },
          },
        },
      },
      networks: {
        hardhatMainnet: {
          type: "edr-simulated",
          chainType: "l1",
        },
        hardhatOp: {
          type: "edr-simulated",
          chainType: "op",
        },
        sepolia: {
          type: "http",
          chainType: "l1",
          url: configVariable("SEPOLIA_RPC_URL"),
          accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
        },
      },
    });
    VITE_CHAIN_ID=11155111
    VITE_API_BASE_URL=http://localhost:8000
    VITE_PAYMENT_GATEWAY_ADDRESS=
    VITE_MYUSD_ADDRESS=
    VITE_LOYALTY_NFT_ADDRESS=
    SEPOLIA_RPC_URL=
    PAYMENT_GATEWAY_ADDRESS=
    MYUSD_ADDRESS=
    LOYALTY_NFT_ADDRESS=
    PINATA_JWT=
    PINATA_GATEWAY=
    SEPOLIA_RPC_URL=
    SEPOLIA_PRIVATE_KEY=
    import { expect } from "chai";
    import { network } from "hardhat";
    
    const { ethers } = await network.create();
    
    describe("Counter", function () {
      it("Should emit the Increment event when calling the inc() function", async function () {
        const counter = await ethers.deployContract("Counter");
    
        await expect(counter.inc()).to.emit(counter, "Increment").withArgs(1n);
      });
    
      it("The sum of the Increment events should match the current value", async function () {
        const counter = await ethers.deployContract("Counter");
        const deploymentBlockNumber = await ethers.provider.getBlockNumber();
    
        // run a series of increments
        for (let i = 1; i <= 10; i++) {
          await counter.incBy(i);
        }
    
        const events = await counter.queryFilter(
          counter.filters.Increment(),
          deploymentBlockNumber,
          "latest",
        );
    
        // check that the aggregated events match the current value
        let total = 0n;
        for (const event of events) {
          total += event.args.by;
        }
    
        expect(await counter.x()).to.equal(total);
      });
    });
    import { useState } from 'react'
    import heroImg from './assets/hero.png'
    import reactLogo from './assets/react.svg'
    import viteLogo from './assets/vite.svg'
    import './App.css'
    
    function App() {
      const [count, setCount] = useState(0)
    
      return (
        <>
          <section id="center">
            <div className="hero">
              <img src={heroImg} className="base" width="170" height="179" alt="" />
              <img src={reactLogo} className="framework" alt="React logo" />
              <img src={viteLogo} className="vite" alt="Vite logo" />
            </div>
            <div>
              <h1>Get started</h1>
              <p>
                Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
              </p>
            </div>
            <button
              type="button"
              className="counter"
              onClick={() => setCount((count) => count + 1)}
            >
              Count is {count}
            </button>
          </section>
    
          <div className="ticks"></div>
    
          <section id="next-steps">
            <div id="docs">
              <svg className="icon" role="presentation" aria-hidden="true">
                <use href="/icons.svg#documentation-icon"></use>
              </svg>
              <h2>Documentation</h2>
              <p>Your questions, answered</p>
              <ul>
                <li>
                  <a href="https://vite.dev/" target="_blank">
                    <img className="logo" src={viteLogo} alt="" />
                    Explore Vite
                  </a>
                </li>
                <li>
                  <a href="https://react.dev/" target="_blank">
                    <img className="button-icon" src={reactLogo} alt="" />
                    Learn more
                  </a>
                </li>
              </ul>
            </div>
            <div id="social">
              <svg className="icon" role="presentation" aria-hidden="true">
                <use href="/icons.svg#social-icon"></use>
              </svg>
              <h2>Connect with us</h2>
              <p>Join the Vite community</p>
              <ul>
                <li>
                  <a href="https://github.com/vitejs/vite" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#github-icon"></use>
                    </svg>
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="https://chat.vite.dev/" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#discord-icon"></use>
                    </svg>
                    Discord
                  </a>
                </li>
                <li>
                  <a href="https://x.com/vite_js" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#x-icon"></use>
                    </svg>
                    X.com
                  </a>
                </li>
                <li>
                  <a href="https://bsky.app/profile/vite.dev" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#bluesky-icon"></use>
                    </svg>
                    Bluesky
                  </a>
                </li>
              </ul>
            </div>
          </section>
    
          <div className="ticks"></div>
          <section id="spacer"></section>
        </>
      )
    }
    
    export default App
    # Hardhat + ethers project
    
    ## Project layout
    
    ```
    contracts/        Solidity source files (*.sol) and unit tests (*.t.sol)
    test/             TypeScript integration tests and Solidity unit tests (*.sol)
    ignition/         Hardhat Ignition deployment modules
    scripts/          Standalone scripts run with `hardhat run`
    hardhat.config.ts
    ```
    
    ## Working in this project
    
    When writing or modifying tests, configuring `hardhat.config.ts`, or interacting with the network from TypeScript, invoke the **`hardhat`** skill. It covers Solidity and TypeScript testing, how to choose between them, `forge-std` cheatcodes, the `network.create()` API, `networkHelpers`, and the compile-then-typecheck workflow. The skill itself points to the matching `hardhat-toolbox-*` skill for toolbox-specific guidance (signers, contract interaction, assertions).
    
    ## Docs
    
    - Hardhat 3 — https://hardhat.org/llms.txt
    - ethers.js — https://docs.ethers.org/v6/
    ✓ • 647ms

## Activity

    file changes: Completed · 1 changes
    Add: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\AGENTS.md
    # Repository Guidelines
    
    ## Project Structure & Module Organization
    
    This repository currently contains starter applications for a Sepolia blockchain payment gateway:
    
    - `frontend/`: React/Vite application; components and styles in `src/`, imported images in `src/assets/`, static files in `public/`.
    - `backend/`: Python/FastAPI service in `app/main.py`; dependencies in `requirements.txt`. The current endpoint is `/health`.
    - `contracts/`: Hardhat project; Solidity sources in `contracts/`, TypeScript tests in `test/`, deployment modules in `ignition/modules/`, utilities in `scripts/`. Read `contracts/AGENTS.md` before working there.
    - `docs/local/requirements/` and `docs/local/dependencies/`: requirement sources. Phase 3 analysis lives in `docs/local/business-rules.md` and `docs/local/architecture/`.
    
    ## Build, Test, and Development Commands
    
    Run commands from the indicated module directory; there is no root build script.
    
    - Frontend: `npm install`, then `npm run dev` for local development, `npm run build` for production assets, `npm run preview` to preview the build, and `npm run lint` for ESLint checks.
    - Backend: create a virtual environment with `python -m venv .venv`; use its interpreter for `python -m pip install -r requirements.txt`. Run `python -m uvicorn app.main:app --reload` from `backend/`.
    - Contracts: `npm install`, `npx hardhat compile`, and `npx hardhat test` install dependencies, compile contracts, and execute tests.
    
    ## Coding Style & Naming Conventions
    
    Follow adjacent code: two-space indentation and single quotes without semicolons in frontend JavaScript; two-space indentation, double quotes, and semicolons in contract TypeScript; four-space indentation in Python. Use PascalCase for React components and Solidity contracts, camelCase for JavaScript/TypeScript functions, and snake_case for Python functions. Frontend ESLint includes React Hooks and Fast Refresh rules; no shared formatter is configured.
    
    ## Testing Guidelines
    
    Contracts use Hardhat, Mocha/Chai, and Solidity tests (`*.t.sol`); follow `test/Counter.ts` and `contracts/Counter.t.sol`. Backend dependencies include pytest; add tests named `test_*.py` and run `python -m pytest`. No backend test suite, frontend test script, or coverage threshold is currently defined. Trace payment tests to Jira BR/AC, including failure and duplicate-event cases.
    
    ## Commit & Pull Request Guidelines
    
    History uses prefixes such as `chore:` and `refactor:`. Continue that style with concise imperative summaries. Reference relevant Jira IDs, such as `BPG-15`. PRs should describe behavior changes, linked issues, checks run, and unresolved integration assumptions; include screenshots for UI changes.
    
    ## Security & Requirements
    
    Use module `.env.example` files as configuration templates. Never commit private keys, seed phrases, RPC credentials, or Pinata tokens; `VITE_*` values are public. Preserve source BR/AC, distinguish Confirmed/Proposed/TBD decisions, and never mark invoices Paid from pending transactions or UI state alone.

## Activity

    $ $text = Get-Content -LiteralPath AGENTS.md -Raw; ($text -split '\s+' | Where-Object { $_ }).Count; git status --short
    392
    ?? AGENTS.md
    ?? docs/
    ✓ • 322ms

## Assistant

Created [AGENTS.md](AGENTS.md) after confirming none existed at the repository root.

The 392-word guide covers project structure, development commands, coding style, testing, commits/PRs, and security. Existing nested guidelines were preserved.

## User

Đọc toàn bộ tài liệu Markdown trong `docs/local/` và phân tích cấu trúc repository hiện tại.

Cập nhật `AGENTS.md` theo các yêu cầu:

- Vai trò và phạm vi phát triển EPIC-03 (BPG-15 đến BPG-18).
- Danh sách tài liệu cần đọc trước khi thực hiện task.
- Business Rules và Acceptance Criteria bắt buộc tuân thủ.
- Kiến trúc, Tech Stack và Integration Contracts.
- Quy tắc coding, bảo mật và kiểm thử.
- Không tự suy diễn yêu cầu hoặc triển khai nội dung On Hold.
- Không chỉnh sửa thành phần thuộc Epic khác khi chưa được cho phép.
- Đánh dấu TBD đối với thông tin chưa được thống nhất.

Giữ AGENTS.md ngắn gọn, ưu tiên tham chiếu đến tài liệu nguồn thay vì sao chép toàn bộ nội dung.

Chỉ cập nhật AGENTS.md, chưa triển khai source code.

## Assistant

Tôi sẽ đọc toàn bộ Markdown trong `docs/local/`, kiểm tra cấu trúc repository và cấu hình hiện có, rồi chỉ cập nhật `AGENTS.md` để hướng dẫn phát triển EPIC-03 bằng các tham chiếu ngắn gọn.

## Activity

    $ Get-Content -LiteralPath AGENTS.md -Encoding UTF8; rg --files docs/local -g '*.md'; Get-ChildItem -Force -Name; rg --files frontend backend contracts -g '!package-lock.json' -g '!node_modules/**'; git status --short
    # Repository Guidelines
    
    ## Project Structure & Module Organization
    
    This repository currently contains starter applications for a Sepolia blockchain payment gateway:
    
    - `frontend/`: React/Vite application; components and styles in `src/`, imported images in `src/assets/`, static files in `public/`.
    - `backend/`: Python/FastAPI service in `app/main.py`; dependencies in `requirements.txt`. The current endpoint is `/health`.
    - `contracts/`: Hardhat project; Solidity sources in `contracts/`, TypeScript tests in `test/`, deployment modules in `ignition/modules/`, utilities in `scripts/`. Read `contracts/AGENTS.md` before working there.
    - `docs/local/requirements/` and `docs/local/dependencies/`: requirement sources. Phase 3 analysis lives in `docs/local/business-rules.md` and `docs/local/architecture/`.
    
    ## Build, Test, and Development Commands
    
    Run commands from the indicated module directory; there is no root build script.
    
    - Frontend: `npm install`, then `npm run dev` for local development, `npm run build` for production assets, `npm run preview` to preview the build, and `npm run lint` for ESLint checks.
    - Backend: create a virtual environment with `python -m venv .venv`; use its interpreter for `python -m pip install -r requirements.txt`. Run `python -m uvicorn app.main:app --reload` from `backend/`.
    - Contracts: `npm install`, `npx hardhat compile`, and `npx hardhat test` install dependencies, compile contracts, and execute tests.
    
    ## Coding Style & Naming Conventions
    
    Follow adjacent code: two-space indentation and single quotes without semicolons in frontend JavaScript; two-space indentation, double quotes, and semicolons in contract TypeScript; four-space indentation in Python. Use PascalCase for React components and Solidity contracts, camelCase for JavaScript/TypeScript functions, and snake_case for Python functions. Frontend ESLint includes React Hooks and Fast Refresh rules; no shared formatter is configured.
    
    ## Testing Guidelines
    
    Contracts use Hardhat, Mocha/Chai, and Solidity tests (`*.t.sol`); follow `test/Counter.ts` and `contracts/Counter.t.sol`. Backend dependencies include pytest; add tests named `test_*.py` and run `python -m pytest`. No backend test suite, frontend test script, or coverage threshold is currently defined. Trace payment tests to Jira BR/AC, including failure and duplicate-event cases.
    
    ## Commit & Pull Request Guidelines
    
    History uses prefixes such as `chore:` and `refactor:`. Continue that style with concise imperative summaries. Reference relevant Jira IDs, such as `BPG-15`. PRs should describe behavior changes, linked issues, checks run, and unresolved integration assumptions; include screenshots for UI changes.
    
    ## Security & Requirements
    
    Use module `.env.example` files as configuration templates. Never commit private keys, seed phrases, RPC credentials, or Pinata tokens; `VITE_*` values are public. Preserve source BR/AC, distinguish Confirmed/Proposed/TBD decisions, and never mark invoices Paid from pending transactions or UI state alone.
    docs/local\requirements\US12-BPG-18.md
    docs/local\requirements\US11-BPG-17.md
    docs/local\requirements\US10-BPG-16.md
    docs/local\requirements\US09-BPG-15.md
    docs/local\requirements\EPIC-03.md
    docs/local\dependencies\EPIC-06.md
    docs/local\dependencies\EPIC-05.md
    docs/local\dependencies\EPIC-04.md
    docs/local\dependencies\EPIC-02.md
    docs/local\dependencies\EPIC-01.md
    docs/local\dependencies\BPG-31.md
    docs/local\business-rules.md
    docs/local\architecture\system-architecture.md
    docs/local\architecture\payment-workflow.md
    docs/local\architecture\integration-contracts.md
    .git
    backend
    contracts
    docs
    frontend
    .gitignore
    AGENTS.md
    README.md
    backend\requirements.txt
    backend\app\main.py
    backend\.env.example
    contracts\tsconfig.json
    contracts\test\Counter.ts
    contracts\scripts\send-op-tx.ts
    contracts\README.md
    contracts\package.json
    contracts\ignition\modules\Counter.ts
    frontend\vite.config.js
    contracts\hardhat.config.ts
    contracts\contracts\Counter.t.sol
    contracts\contracts\Counter.sol
    contracts\CLAUDE.md
    contracts\AGENTS.md
    contracts\.env.example
    frontend\index.html
    frontend\eslint.config.js
    frontend\.env.example
    frontend\README.md
    frontend\package.json
    frontend\src\main.jsx
    frontend\src\index.css
    frontend\public\icons.svg
    frontend\public\favicon.svg
    frontend\src\App.css
    frontend\src\App.jsx
    frontend\src\assets\vite.svg
    frontend\src\assets\react.svg
    frontend\src\assets\hero.png
    ?? AGENTS.md
    ?? docs/
    ✓ • 343ms

## Activity

    $ Get-ChildItem -LiteralPath docs/local -Recurse -Filter *.md -File | ForEach-Object { Write-Output "`n### FILE: $($_.FullName)"; Get-Content -LiteralPath $_.FullName -Encoding UTF8 }
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\business-rules.md
    # Phase 3 — Business Rules của EPIC-03
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-BR / Tổng hợp quy tắc hiện hành |
    | Phiên bản / trạng thái | 0.1 / Draft, chờ review BPG-31 |
    | Ngày / owner | 2026-11-29 / Vai trò phân tích EPIC-03; người phụ trách TBD |
    | Upstream | Snapshot 11 file Phase 1–2 trong hai thư mục nguồn; nguồn không ghi version |
    | Change log | 0.1: tổng hợp BR/AC, phạm vi và truy vết; không tạo BR/AC mới |
    
    ## 1. Căn cứ và cách đọc
    
    **Confirmed** = được tài liệu nguồn nêu rõ, không có nghĩa đã triển khai hoặc đã kiểm thử. **Proposed** = phương án kỹ thuật chưa được nhóm chấp thuận. **TBD** = chưa có quyết định/interface đủ chi tiết. Các BR/AC dưới đây giữ nguyên ID theo từng Epic/Story, không đánh số lại.
    
    Đã đọc toàn bộ nguồn:
    
    - [EPIC-03 / BPG-7](requirements/EPIC-03.md); [US-09 / BPG-15](requirements/US09-BPG-15.md); [US-10 / BPG-16](requirements/US10-BPG-16.md); [US-11 / BPG-17](requirements/US11-BPG-17.md); [US-12 / BPG-18](requirements/US12-BPG-18.md).
    - [EPIC-01 / BPG-1](dependencies/EPIC-01.md); [EPIC-02 / BPG-6](dependencies/EPIC-02.md); [EPIC-04 / BPG-8](dependencies/EPIC-04.md); [EPIC-05 / BPG-9](dependencies/EPIC-05.md); [EPIC-06 / BPG-10](dependencies/EPIC-06.md); [BPG-31](dependencies/BPG-31.md).
    
    Jira ID lấy từ nguồn, không suy diễn URL Jira. Các file Word/Excel và Story ngoài EPIC-03 chỉ được nguồn nhắc tới, không được cung cấp trong hai thư mục; không xác nhận trực tiếp nội dung của chúng.
    
    ## 2. Quy tắc EPIC-03 và truy vết AC — Confirmed
    
    | Nguồn | Quy tắc / hành vi theo nguồn | Tác động thiết kế |
    |---|---|---|
    | EPIC-03 BR01; BPG-16 AC03 | MetaMask kết nối và ký; không thu Private Key/Seed Phrase | UI yêu cầu ví ký, không nhận secret |
    | EPIC-03 BR02; BPG-17 AC01–03 | Blockchain là nguồn chính; Web3.py chỉ đồng bộ Paid sau xác minh giao dịch thành công, đúng contract/invoiceId | Không xác nhận bằng thao tác UI hoặc tx hash đơn lẻ |
    | BPG-15 AC01 | Merchant nhập Order ID, mặt hàng, số lượng, đơn giá; tổng số lượng × đơn giá khớp số tiền hóa đơn | Kiểm tra tổng trước createInvoice; quy ước biểu diễn tiền còn TBD |
    | BPG-15 AC02–03 | Link hoặc QR dẫn đúng Checkout; số tiền/trạng thái đọc từ contract | Không bắt buộc đồng thời cả link và QR |
    | BPG-15 AC04 | Chỉ ví Merchant hợp lệ rút tiền; sai quyền báo rõ | UI phản ánh quyền, contract vẫn thực thi quyền |
    | BPG-16 AC01–02 | Checkout đọc trực tiếp blockchain; chỉ hóa đơn tồn tại, Unpaid được thanh toán; số phải trả theo contract | Không lấy giá hiển thị làm quyết định thu tiền |
    | BPG-16 AC04; BPG-18 AC03 | Từ chối ký, sai mạng, thiếu số dư, revert, RPC lỗi phải có thông báo rõ; không tự gán Paid | Lỗi giao dịch tách khỏi trạng thái hóa đơn |
    | BPG-17 AC04 | Xử lý lại cùng Event không tạo biên lai/hành động trùng | Phối hợp chống trùng với EPIC-04 |
    | BPG-18 AC01–02 | Unpaid/Paid/Withdrawn tách khỏi Pending/thành công/thất bại hoặc từ chối; hash khi có và explorer | Approve thành công không đồng nghĩa invoice Paid |
    | BPG-18 AC04 | Refresh lấy lại trạng thái on-chain đúng, không thanh toán lặp | Đọc lại thay vì khôi phục Paid từ dữ liệu UI |
    
    ## 3. Quy tắc và ràng buộc liên Epic — Confirmed
    
    | Nguồn | Ràng buộc áp dụng cho EPIC-03 |
    |---|---|
    | EPIC-01 BR01–02; BPG-2/BPG-5 | Sepolia; invoiceId duy nhất; Order ID không trùng trong cùng Merchant; tiền >0; Merchant bất biến |
    | EPIC-01 BR03; BPG-2–4 | Unpaid → Paid → Withdrawn; không sửa/xóa/hủy hoặc thanh toán trùng |
    | EPIC-01 BR04–05; BPG-4 | Phí dịch vụ 0%; người gửi trả gas ETH; Merchant sở hữu rút toàn bộ MyUSD thực thu một lần sau Paid |
    | EPIC-02 BR01; BPG-11/12 | MyUSD ERC-20 thử nghiệm; balance/allowance đủ; approve đúng PaymentGateway; transferFrom chỉ lấy đúng tiền phải trả, không thu allowance dư |
    | EPIC-02 BR02/04; BPG-14 | NFT hợp lệ có trước thanh toán giảm 10%, không cộng dồn; contract quyết định tiền; Round Half Up tới hai chữ số thập phân |
    | EPIC-02 BR03; BPG-13 | Mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD được mint một NFT; bằng/dưới 100 hoặc thất bại không mint |
    | EPIC-04 BR01–02; BPG-19–21 | Invoice/Profile/Receipt mapping CID đúng; một biên lai chính thức mỗi hóa đơn Paid; IPFS lỗi không đổi kết quả thanh toán, không chặn Paid/Withdrawn |
    | EPIC-04 BR03–04; BPG-22 | Mã hóa dữ liệu nhạy cảm trước IPFS, Receipt PDF được mã hóa; không công khai khóa; quyền theo ví/vai trò/quan hệ tài nguyên, xác minh chữ ký và chống phát lại |
    | BPG-31; EPIC-04 output cho EPIC-03 | Checkout được đọc thông tin công khai cần thiết trước thanh toán; tài liệu riêng tư phải qua kiểm quyền |
    | EPIC-05, US-17–20 / BPG-23–26 | Cung cấp luồng và bằng chứng để kiểm thử BR/AC, tích cực/tiêu cực, E2E và tích hợp; không suy diễn AC chi tiết chưa có |
    | EPIC-06 BR01–02, US-21–24 / BPG-27–30 | Cung cấp minh chứng thực tế cho báo cáo/demo; định dạng Word/slide thuộc EPIC-06, không biến thành yêu cầu UI |
    
    ## 4. Phạm vi MVP và ngoài phạm vi
    
    **MVP EPIC-03 (Confirmed):** Dashboard createInvoice, link hoặc QR, đọc trạng thái và withdraw; Checkout MetaMask, đọc tiền/discount/balance/allowance/NFT và approve khi cần, payInvoice; Web3.py Payment API + InvoicePaid listener xác minh/chống trùng; hiển thị trạng thái/lỗi/hash/explorer, refresh. Tích hợp giao nhận Invoice JSON, dữ liệu thanh toán đã xác minh, lịch sử tài liệu và xem/tải theo quyền với EPIC-04 (EPIC-03 output A–C; BPG-15–22).
    
    Receipt PDF, IPFS, mã hóa, RBAC và mint/discount on-chain là dependency MVP do Epic chủ quản thực hiện, không chuyển sang EPIC-03. Lịch sử hóa đơn Customer phục vụ truy xuất tài liệu (BPG-21) vẫn cần tích hợp; không đồng nhất với lịch sử giao dịch chi tiết đang On Hold của BPG-18.
    
    **Ngoài MVP / On Hold theo nguồn:** tìm kiếm/lọc/phân trang, tải QR PNG, thống kê nâng cao (BPG-15); tối ưu Checkout nâng cao (BPG-16); bắt buộc đúng 2 confirmations, checkpoint/backfill/reorg nâng cao (BPG-17); lịch sử giao dịch chi tiết, phí gas trên UI, dropped/replaced nâng cao (BPG-18). Không áp đặt giới hạn Order ID/số tiền/độ chính xác đang hoãn, cấm Merchant tự trả, rút từng phần/hàng loạt, refund/tranh chấp/escrow, mainnet/fiat/tiền thật (EPIC-01). Không thêm faucet/burn, soulbound/marketplace, ưu đãi tùy chỉnh (EPIC-02). Không bắt buộc retry IPFS đúng 3 lần, Receipt status chi tiết, TTL nonce/session cố định, xoay khóa nâng cao (EPIC-04). Không thêm số lượng test/diễn tập, CI/CD nâng cao, số sơ đồ/slide hoặc chuẩn định dạng đang hoãn (EPIC-05/06).
    
    ## 5. Đối chiếu Phase 3
    
    | Kiểm tra | Kết quả / giới hạn |
    |---|---|
    | BPG-15 AC01–04 | PASS về truy vết thiết kế: §2; [kiến trúc](architecture/system-architecture.md) §3; [workflow](architecture/payment-workflow.md) §2/4 |
    | BPG-16 AC01–04 | PASS về truy vết thiết kế: §2; workflow §3/6 |
    | BPG-17 AC01–04 | PASS về truy vết thiết kế: §2; [integration](architecture/integration-contracts.md) §2–6; workflow §3/5 |
    | BPG-18 AC01–04 | PASS về truy vết thiết kế: §2; workflow §6 |
    | Ranh giới, tiền, trạng thái, IPFS giữa 4 file | PASS về đối chiếu nội dung: cùng nguồn on-chain, cùng owner và không lấy IPFS làm điều kiện Paid |
    | ABI/API/schema/quyền triển khai cụ thể | BLOCKED: thiếu bàn giao; danh sách Q-01–Q-10 tại integration §7 |
    | Xác minh implementation, testnet, toàn bộ 100 AC | N/A cho implementation; BLOCKED cho 100 AC: chỉ có 16 AC Story EPIC-03 trong bộ nguồn |
    
    Không phát hiện BR/AC hiện hành mâu thuẫn trực tiếp trong 11 file. Có điểm cần làm rõ: Checkout đọc trực tiếp so với qua API; phân chia chống trùng listener/Receipt; lịch sử tài liệu so với lịch sử giao dịch On Hold. Phân tích và phương án ở Q-05/06/09, chưa coi là quyết định nhóm. BPG-31 nhắc 17 BR/100 AC nhưng bộ nguồn này chỉ có 17 BR đánh số ở Epic và 16 AC của bốn Story; không thể chứng nhận toàn bộ AC liên Epic.
    
    Trạng thái bàn giao là **Draft có truy vết**, chưa đủ căn cứ xác nhận BPG-31 DoD01/03/04 hoặc nghiệm thu chức năng. Không sửa nguồn, không lập Implementation Plan.
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\integration-contracts.md
    # Phase 3 — Integration Contracts
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-INT / Hợp đồng tích hợp ở mức ngữ nghĩa |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Đầu mối tích hợp EPIC-01–04 theo BPG-31; cá nhân TBD |
    | Nguồn / upstream | [Danh mục 11 nguồn](../business-rules.md#1-căn-cứ-và-cách-đọc), snapshot không ghi version |
    | Change log | 0.1: inventory interface, dữ liệu và khoảng trống; chưa chốt wire contract |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). BPG-31 DoD03 yêu cầu giao diện đủ để phát triển độc lập; tài liệu hiện chỉ xác nhận ngữ nghĩa có căn cứ. Không có ABI, OpenAPI hoặc JSON Schema được nhóm duyệt trong nguồn.
    
    ## 1. Network, RPC và artifacts
    
    | Hạng mục | Trạng thái / trách nhiệm |
    |---|---|
    | Network | Confirmed: Ethereum Sepolia (EPIC-01 BR01); giá trị chain ID cấu hình và explorer base URL chưa được nguồn bàn giao, TBD |
    | RPC | Confirmed: Web3.py đọc qua Ethereum RPC (BPG-17); URL/provider/transport/credentials/quota TBD, BPG-31/32 |
    | PaymentGateway | ABI + Contract Address + phiên bản deployment TBD; EPIC-01, BPG-5 |
    | MyUSD / Loyalty NFT | ABI + Contract Address + decimals/thông số thực tế TBD; EPIC-02, BPG-11/13 |
    | Interface versioning | Version ABI/API/schema, vị trí artifact, người duyệt và cách cập nhật TBD; BPG-31 DoD04 |
    
    Không có địa chỉ/endpoint giả dùng như artifact thật. Các thông số 18 decimals, 10 triệu token, 10.000 MYUSD/ví, Pinata/AES-256-GCM chỉ là Proposed trong BPG-31.
    
    ## 2. Input/Output giữa Epic — Confirmed về nội dung
    
    | Producer → consumer | Input / output nghiệp vụ | Jira / nguồn |
    |---|---|---|
    | 03 → 01 | Ý định tạo: Order ID, tổng tiền hợp lệ, ví Merchant ký; pay: tham chiếu invoice và ví Customer; withdraw: invoice và ví Merchant | EPIC-03 output B; BPG-2–4/15–16. Đây không phải danh sách ABI parameters |
    | 01 → 03 | invoiceId, Order ID, Merchant, giá gốc, trạng thái; số phải trả, kết quả payment/withdraw; ABI/address/Event | EPIC-01 output A/B; BPG-2–5 |
    | 02 → 03 | ABI/address token/NFT, balance/allowance/NFT ownership, tiền do contract quyết định, NFT nhận được | EPIC-02 output B; BPG-11–14 |
    | 03 → 02/01 | Customer approve đúng PaymentGateway khi allowance thiếu; pay theo giá contract | BPG-12/16; không gọi transferFrom từ UI thay Gateway |
    | 03 → 04 | Order ID, items/số lượng/đơn giá/tổng; invoiceId/Merchant để mapping; payment đã xác minh gồm invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, tx hash | EPIC-03 output B; BPG-19/20 |
    | 04 → 03 | CID/tham chiếu, dữ liệu công khai được phép, trạng thái có/không Receipt, tài liệu theo quyền, lịch sử Customer và lỗi | EPIC-04 output B; BPG-19–22 |
    | 03 → 05/06 | DApp/API, luồng demo, dữ liệu và minh chứng tx/trạng thái/lỗi, không secret | EPIC-03 output B; EPIC-05/06 |
    
    ## 3. Smart Contract Functions và Events
    
    | Interface được nguồn xác nhận | Input/output ngữ nghĩa | ABI và điểm TBD |
    |---|---|---|
    | createInvoice() | Tạo invoice theo Order ID/tổng tiền/ví Merchant; đọc lại invoiceId, Unpaid | Tham số, kiểu, return, cách lấy ID qua dữ liệu hoặc Event; BPG-2/15 |
    | payInvoice() | Thanh toán invoice tồn tại Unpaid bằng MyUSD; kết quả Paid, Customer, thực thu, hash và InvoicePaid | Tham số/return/revert; tích hợp discount/mint; BPG-3/12–14/16 |
    | withdrawFunds() | Merchant sở hữu rút toàn bộ thực thu một lần sau Paid; đọc Withdrawn, còn rút 0 | Tham số/return/revert; Event tên cụ thể không bắt buộc; BPG-4/15 |
    | Đọc invoice và số phải trả | invoiceId; giá gốc, Merchant/Order ID/trạng thái; giá theo Customer/NFT | Tên hàm, kiểu ID, enum encoding, quote theo ví, Customer/discount thực tế lấy ở đâu; BPG-5/14/16 |
    | ERC-20 balanceOf, allowance, approve, transferFrom | Đọc token/owner/spender; UI approve PaymentGateway; Gateway thu đúng tiền | ABI/types/units, giá trị approve nhóm thống nhất; BPG-11/12 |
    | Kiểm tra NFT và mint | Đọc sở hữu hợp lệ, mint theo thực trả >100 | Interface cụ thể, mint/ownership, cách lấy tokenId; BPG-13/14; không thêm tên hàm bắt buộc |
    | InvoicePaid | Bằng chứng payment đúng contract/invoiceId kèm receipt thành công | Signature, indexed fields, kiểu trường/topics và version TBD; BPG-3/17 |
    
    Các tên có dấu () mô tả nghiệp vụ theo nguồn, không khẳng định hàm không tham số. Không bắt buộc thêm InvoiceCreated/Withdrawn Event. Trường Receipt không có trong InvoicePaid phải đọc từ on-chain tương ứng (EPIC-01 output B); vị trí và cách giữ dữ liệu lịch sử cần chốt Q-03.
    
    ## 4. API Request/Response
    
    Các dòng sau là **Confirmed về nhu cầu dữ liệu**, không phải endpoint/schema wire đã chốt. Method/path, status HTTP, tên field, kiểu/required/null, pagination và lỗi code chưa có trong nguồn. Không thêm pagination vào MVP.
    
    | Giao tiếp | Request ngữ nghĩa | Response ngữ nghĩa / lỗi nguồn |
    |---|---|---|
    | UI → Payment API: đọc invoice | Tham chiếu invoice; ngữ cảnh Customer nếu đọc giá theo NFT | Dữ liệu invoice/trạng thái từ chain, giá phải trả theo contract; không tồn tại/RPC lỗi (BPG-16–18) |
    | UI → Payment API: theo dõi kết quả | Tx hash khi đã có và tham chiếu invoice; cách gửi/query TBD | Pending hoặc kết quả xác minh, invoice state và hash; failed/wrong contract/invoice không được Paid (BPG-17/18) |
    | UI → Document module: Invoice/Profile upload | Dữ liệu Invoice/Profile, ví và bằng chứng quyền theo giao thức TBD | CID/tham chiếu mapping đúng hoặc lỗi upload/permission (BPG-19/22) |
    | Payment verifier → Receipt module | Payment đã xác minh tại §5 | Kết quả có/không Receipt và tham chiếu/CID hoặc lỗi; cơ chế gọi/ack TBD (BPG-17 AC04; BPG-20) |
    | UI → Document module: đọc công khai | Tham chiếu invoice/Merchant | Chỉ thông tin được phép trước trả tiền, không cấp plaintext riêng tư (BPG-31) |
    | UI ↔ Document module: xác thực và xem/tải/lịch sử | Bằng chứng ký ví, tài nguyên; giao thức challenge/nonce TBD | Nội dung được phép/Receipt PDF/lịch sử Customer; permission denied, thiếu CID/file, tải lỗi (BPG-21/22) |
    
    Không suy diễn request từ browser là payment đã xác minh. Payment API xác minh; Document module xác thực nguồn bàn giao nội bộ và quyền truy xuất theo interface cần thống nhất Q-04/08. UI không nhận khóa giải mã công khai.
    
    ## 5. Data Schema — từ điển dữ liệu, chưa phải JSON Schema
    
    | Nhóm | Nội dung bắt buộc về mặt nghiệp vụ theo nguồn | Chưa thống nhất |
    |---|---|---|
    | Invoice on-chain | invoiceId, Order ID, Merchant, tiền gốc, trạng thái; BPG-2 | ABI/types/encoding/read interface |
    | Digital Invoice | Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng; tham chiếu invoiceId/Merchant để link CID; EPIC-03 output B, BPG-19 | Tên thuộc tính item, kiểu tiền/số lượng, required/null, thời điểm upload/mapping |
    | Giá / quote | Giá gốc, discount, số phải trả theo contract và ví Customer; BPG-14/16 | Discount biểu diễn tỷ lệ hay số tiền hoặc cả hai, units/rounding mapping |
    | Payment đã xác minh | invoiceId, Merchant, Customer thực trả, giá gốc, discount, số thực trả, transaction hash; EPIC-03 output B | Wire types, nguồn từng field, version và định danh chống trùng; không lấy quote hiện tại thay giá trị lúc trả |
    | Receipt | PDF tối thiểu invoiceId, giá gốc, discount, thực trả, hash; Receipt CID liên kết đúng invoice; BPG-20 | Interface metadata/schema, mapping và cơ chế giữ một bản chính thức |
    | Merchant Profile | Nhận diện Merchant, chính sách hoàn tiền; Profile CID; BPG-19 | Fields chi tiết và phân loại công khai/nhạy cảm; chính sách không thêm nghiệp vụ refund |
    | CID mapping | Invoice CID, Receipt CID, Profile CID đúng invoiceId/Merchant; EPIC-04 BR01 | Nơi lưu, quyền cập nhật, tính nhất quán; không mặc định on-chain |
    | Trạng thái | Invoice: Unpaid/Paid/Withdrawn; tx: Pending/thành công/thất bại hoặc từ chối; Receipt: có/không | Enum wire và trạng thái chưa đọc được; không phát minh Receipt lifecycle chi tiết |
    
    Không thể chốt schema máy đọc khi chưa có ID encoding, decimals, tiền theo đơn vị nhỏ nhất, định dạng địa chỉ/hash, nullability và error envelope. Round Half Up 2 chữ số là Confirmed; token 18 decimals chỉ Proposed. Tổng mặt hàng phải khớp invoice (BPG-15 AC01); quy tắc đầu vào chi tiết đang On Hold không được tự bổ sung.
    
    ## 6. Xác minh và chống trùng
    
    **Confirmed:** BPG-17 AC02–04 yêu cầu receipt/log InvoicePaid đúng contract, đúng invoiceId và giao dịch thành công; pending/failed/sai contract không Paid. Invoice state đọc lại on-chain; dữ liệu đã xác minh mới chuyển Receipt. BPG-20 yêu cầu một Receipt chính thức; EPIC-04 BR02 tách lỗi IPFS khỏi payment.
    
    **TBD:** cách đối chiếu receipt/log/transaction, nơi lưu tiến độ xử lý/chống trùng, định danh event, ranh giới retry/ack khi listener restart hoặc PDF/upload lỗi, cách bảo đảm dữ liệu gắn deployment/network. Các cơ chế này phục vụ AC hiện hành; không đồng nghĩa bắt buộc checkpoint/backfill/reorg nâng cao hoặc đúng 2 confirmations. Chưa chọn queue/database hoặc khóa idempotency cụ thể.
    
    ## 7. Review, validation và các vấn đề cần xác nhận
    
    Đây là danh sách câu hỏi thiết kế, **không phải BR/AC mới hoặc Implementation Plan**. Mỗi mục ở bản 0.1, trạng thái chưa giải quyết; owner là vai trò đề nghị xác nhận, cá nhân TBD.
    
    | ID / mức | Nguồn, kỳ vọng so với quan sát | Tác động / nội dung cần xác nhận | Owner / kết quả |
    |---|---|---|---|
    | Q-01 / blocker | BPG-31 DoD01/04: cần đồng thuận; nguồn chỉ nêu stack đề xuất | Nhóm chốt stack/version, owner, phiên bản interface và người duyệt; Solidity/Sepolia/MetaMask/Web3.py có căn cứ riêng, không biến toàn stack thành Confirmed | 4 thành viên / BLOCKED |
    | Q-02 / blocker | BPG-5/11/13, BPG-31 DoD03: cần ABI/deployment; chưa có artifacts | Bàn giao ABI/signatures/Event/indexed fields, invoice ID/status encoding, ba addresses, network config/RPC/explorer; môi trường theo BPG-32 chưa có nguồn | EPIC-01/02, BPG-32 / BLOCKED |
    | Q-03 / blocker | BPG-12/14/20: tiền phải khớp; chưa có quy ước wire/on-chain | Chốt decimals/units/rounding, nguồn từng field receipt, cách đọc giá và Customer tại thời điểm thanh toán, NFT interface; không dùng quote sau payment để tái tính lịch sử | EPIC-01/02/03/04 / BLOCKED |
    | Q-04 / blocker | EPIC-03/04 output C: cần API/schema sớm; nguồn chưa có wire contract | Chốt method/path, types/required/null, error codes, auth nội bộ, dữ liệu payment, Invoice/Profile/Receipt schemas, cách frontend theo dõi tx | EPIC-03/04 / BLOCKED |
    | Q-05 / major | BPG-16 AC01 đọc trực tiếp; BPG-17 flow 1 qua API; hai đường chưa phân vai | Proposed: Checkout đọc trực tiếp bằng wallet/read provider, API cấp trạng thái đã xác minh; phương án API-only cần làm rõ AC01 trước khi chọn. Chốt nguồn hiển thị khi dữ liệu tạm lệch; chi phí là hai đường cần đồng bộ | EPIC-03 / BLOCKED, cần review |
    | Q-06 / blocker | BPG-17 AC04 và BPG-20: chống trùng cả hai phía; thiếu cơ chế | Proposed: thống nhất định danh payment/event và mapping Receipt chính thức giữa hai module. Chọn nơi giữ trạng thái, ack/retry và khôi phục sau lỗi; không mặc định số retry hay queue. Tránh bỏ sót Receipt sau khi đã đánh dấu event xử lý | EPIC-03/04 / BLOCKED |
    | Q-07 / major | BPG-15/18: create/withdraw/refresh đúng chain; chưa có read/lookup interface | Chốt cách lấy invoiceId sau create, liệt kê invoice Merchant, khôi phục tx hash/status sau refresh và nhận lỗi revert; Event thêm tên cụ thể không bắt buộc | EPIC-01/03 / BLOCKED |
    | Q-08 / blocker | BPG-19–22: quyền/chống replay/mã hóa bắt buộc; chi tiết chưa bàn giao | Chốt ma trận tài nguyên/vai trò, trường công khai Checkout, challenge/signature/session/chống replay, giữ khóa, CID mapping, thứ tự upload/link Invoice. Không áp TTL 5/60 phút hoặc AES như đã duyệt | EPIC-04 phối hợp 03 / BLOCKED |
    | Q-09 / major | BPG-21 cần lịch sử tài liệu; BPG-18 hoãn lịch sử giao dịch chi tiết | Không có mâu thuẫn trực tiếp; chốt UI/owner cho lịch sử hóa đơn của Customer thực trả, xem/tải PDF; giữ search/filter/pagination ngoài MVP | EPIC-03/04 / BLOCKED, cần review |
    | Q-10 / major | BPG-31 nhắc 17 BR/100 AC; bộ nguồn có 17 BR và chỉ 16 AC EPIC-03 | Đối chiếu Story liên Epic, BPG-32 và rubric gốc khi được cung cấp; không tuyên bố kiểm đủ 100 AC hoặc DoD hoàn tất | BA/nhóm và EPIC-05/06 / BLOCKED |
    
    Đã đối chiếu ngữ nghĩa với 11 nguồn và ba tài liệu Phase 3 còn lại: PASS về phạm vi/truy vết, không có mâu thuẫn BR/AC trực tiếp được chứng minh. API/ABI/schema thực thi và readiness tích hợp vẫn BLOCKED. Không có xác nhận bên ngoài repository hay kết quả kiểm thử runtime trong lần phân tích này.
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\payment-workflow.md
    # Phase 3 — Payment Workflow
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
    | Nguồn / upstream | [11 nguồn Phase 1–2](../business-rules.md#1-căn-cứ-và-cách-đọc), không ghi version |
    | Change log | 0.1: luồng Merchant/Customer, verification, Receipt và ngoại lệ |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). Luồng dưới đây mô tả hành vi **Confirmed**; thứ tự gọi/interface chưa có trong nguồn được ghi Proposed/TBD, không phải kế hoạch triển khai. ABI/API/data dictionary dùng chung tại [integration-contracts](integration-contracts.md).
    
    ## 1. Điều kiện và trạng thái
    
    Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).
    
    Approve, createInvoice, payInvoice và withdrawFunds là các giao dịch có kết quả riêng. Approve thành công không Paid; ký ví chứng minh sở hữu tài liệu cũng không Paid. Invoice status, transaction status và tình trạng có/không Receipt được hiển thị tách biệt (BPG-17/18; EPIC-04 BR02).
    
    ## 2. Merchant — Create Invoice
    
    1. Merchant kết nối MetaMask; nhập Order ID, mặt hàng, số lượng và đơn giá. Tổng mặt hàng khớp tiền invoice, tiền >0, Order ID duy nhất trong Merchant (BPG-15 AC01; EPIC-01 BR02). Quy tắc định dạng/độ chính xác đầu vào chưa chốt, không áp giới hạn On Hold.
    2. Merchant ký createInvoice theo ABI do EPIC-01 bàn giao. UI theo dõi Pending/hash khi có; từ chối/revert/RPC xử lý tại §6.
    3. Khi giao dịch thành công, đọc lại invoiceId, Merchant, tiền và Unpaid từ chain; Dashboard tạo link **hoặc** QR mở đúng Checkout (BPG-15 AC02–03). Cách lấy ID/read interface TBD Q-02/07.
    4. Cung cấp dữ liệu Digital Invoice và invoiceId/Merchant cho EPIC-04 upload/map CID (EPIC-03 output B; BPG-19). **TBD Q-08:** thứ tự upload trước/sau giao dịch và xử lý mapping dở dang; không có căn cứ bắt contract chờ IPFS. Merchant Profile do EPIC-04 quản lý, EPIC-03 tích hợp upload/truy xuất theo interface.
    
    ## 3. Customer — Connect Wallet, Approve, Payment
    
    1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
    2. Kết nối MetaMask trên mạng phù hợp; đọc balance, allowance và NFT hợp lệ; lấy giá gốc, discount, số phải trả do contract xác định cho Customer (EPIC-02 BR02/04; BPG-16). NFT có trước payment giảm 10% một lần, Round Half Up 2 chữ số; UI không quyết định tiền thực thu.
    3. Nếu allowance thiếu, Customer ký approve MyUSD cho đúng PaymentGateway; theo dõi kết quả rồi đọc lại allowance. Nếu đủ thì không cần approve. Giá trị approve cụ thể TBD; contract không thu phần allowance dư (BPG-12).
    4. Customer ký payInvoice. Gateway kiểm tra invoice Unpaid và balance/allowance đủ, thu đúng thực trả, áp dụng ưu đãi và mint theo EPIC-01/02: một NFT mỗi invoice thành công có số thực trả >100 MYUSD; bằng/dưới ngưỡng không mint (BPG-3/12–14).
    5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
    6. Chỉ sau xác minh mới chuyển payment cho Receipt module; không chờ IPFS để xác nhận payment. Việc đọc trực tiếp/API phối hợp **Proposed**, xem Q-05.
    
    ```mermaid
    sequenceDiagram
      actor C as Customer
      participant UI as Checkout - EPIC-03
      participant W as MetaMask
      participant P as Sepolia PaymentGateway
      participant T as MyUSD / NFT - EPIC-02
      participant V as Web3.py API / Listener
      participant D as Receipt / Documents - EPIC-04
      participant I as IPFS
      C->>UI: Mo link / QR invoice
      UI->>P: Doc invoice truc tiep qua RPC
      P-->>UI: Invoice / trang thai
      C->>W: Ket noi vi
      UI->>P: Doc gia theo Customer
      UI->>T: Doc balance / allowance / NFT
      P-->>UI: Gia goc / discount / so phai tra
      alt Allowance chua du
        UI->>W: Yeu cau ky approve PaymentGateway
        W->>T: Gui approve
        T-->>UI: Ket qua qua receipt / doc lai allowance
      end
      UI->>W: Yeu cau ky payInvoice
      alt Tu choi ky
        W-->>UI: Tu choi - khong xac nhan Paid
      else Gui giao dich
        W->>P: payInvoice qua RPC
        W-->>UI: Tx hash / Pending
        alt Revert
          P-->>V: Receipt that bai
          V-->>UI: Loi - khong xac nhan Paid
        else Thanh cong
          P->>T: Thu dung MyUSD / NFT theo quy tac
          P-->>V: Receipt / InvoicePaid qua RPC
          V->>V: Xac minh contract / invoiceId / thanh cong
          V->>P: Doc du lieu on-chain can bo sung
          V-->>UI: Payment da xac minh / trang thai chain
          V->>D: Payment da xac minh - giao thuc TBD
          D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
          D->>I: Upload PDF da ma hoa
          alt Upload thanh cong
            I-->>D: Receipt CID
            D-->>UI: Co Receipt / tham chieu theo quyen
          else IPFS loi
            I-->>D: Loi upload
            D-->>UI: Chua co Receipt / loi tai lieu
            Note over UI,D: Ket qua payment khong bi dao nguoc
          end
        end
      end
    ```
    
    Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).
    
    ## 4. Merchant — Withdraw
    
    Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.
    
    ```mermaid
    sequenceDiagram
      actor M as Merchant
      participant UI as Dashboard - EPIC-03
      participant W as MetaMask
      participant P as PaymentGateway - EPIC-01
      participant D as Documents - EPIC-04
      M->>UI: Nhap Order ID / items / quantity / price
      UI->>UI: Tinh tong va kiem tra khop invoice
      UI->>W: Ky createInvoice theo ABI TBD
      W->>P: Gui createInvoice qua RPC
      UI->>P: Xac minh giao dich / doc lai invoice
      P-->>UI: invoiceId / Merchant / tien / Unpaid
      UI-->>M: Link hoac QR dung Checkout
      UI->>D: Digital Invoice / invoiceId / Merchant
      Note over UI,D: Thu tu upload va mapping can chot Q-08
      Note over M,P: Customer thanh toan thanh cong theo luong tren
      M->>UI: Yeu cau rut
      UI->>P: Doc trang thai / Merchant so huu
      P-->>UI: Paid / dieu kien rut
      UI->>W: Ky withdrawFunds
      W->>P: Gui withdrawFunds qua RPC
      P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
      UI-->>M: Ket qua / hash / explorer
    ```
    
    Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).
    
    ## 5. Payment Verification, Receipt và IPFS
    
    - **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
    - **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20)
    ... command output truncated for persistence ...
    t kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
    * **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
    * **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.
    
    Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-01.md
    # EPIC-01 | Smart Contract & Payment Core
    
    ## Mục tiêu
    
    Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.
    
    ## Mô tả
    
    Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.
    
    ## Phạm vi (4 User Stories)
    
    * US-01: Create Invoice – Tạo hóa đơn.
    * US-02: Pay Invoice – Thanh toán hóa đơn.
    * US-03: Withdraw Funds – Rút tiền.
    * US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.
    
    ## Hoàn thành khi
    
    Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
    * **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
    * **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
    * **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
    * **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
    * **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
    * **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
    * **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
    * **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
    * **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
    * **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
    * BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
    * BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
    * BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
    * Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-02.md
    # EPIC-02 | ERC-20 Token & Loyalty NFT
    
    ## Mục tiêu
    
    Tạo token thanh toán MyUSD và NFT khách hàng thân thiết, tích hợp thanh toán và chiết khấu ngay trong Smart Contract.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-05: Create MyUSD ERC-20 Token
    * US-06: ERC-20 Approve & TransferFrom Payment
    * US-07: Mint Loyalty NFT
    * US-08: Apply Loyalty NFT Discount
    
    ## Hoàn thành khi
    
    Deploy token và NFT contract trên Sepolia; demo approve/transferFrom, mint một NFT cho mỗi hóa đơn có số tiền thực trả trên 100 MYUSD và chiết khấu cố định 10% cho ví đã sở hữu NFT hợp lệ; có giao dịch minh chứng.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 4 (10 điểm); kết nối với nghiệp vụ thanh toán ở Tiêu chí 1.
    
    ## Business Rules
    
    * **BR01:** Sử dụng MyUSD ERC-20 thử nghiệm, không đại diện cho tiền thật.
    * **BR02:** Customer sở hữu Loyalty NFT hợp lệ trước khi thanh toán được giảm 10%. Không cộng dồn chiết khấu khi sở hữu nhiều NFT.
    * **BR03:** Tự động Mint một NFT cho mỗi hóa đơn thanh toán thành công có số tiền thực trả lớn hơn 100 MYUSD.
    * **BR04:** Smart Contract quyết định số tiền thực trả. Áp dụng Round Half Up đến hai chữ số thập phân.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-05 / BPG-11 – Create MyUSD:** Source code MyUSD ERC-20, ABI, Contract Address trên Sepolia; thông số token (tên, ký hiệu, decimals, nguồn cung đã thống nhất); ví thử nghiệm được cấp token; minh chứng balanceOf/transfer/approve/transferFrom. MyUSD là token thử nghiệm, không bảo đảm bằng tiền thật.
    * **US-06 / BPG-12 – Approve & TransferFrom:** Interface ERC-20 cho PaymentGateway; balance, allowance, số tiền cần thanh toán, kết quả chuyển token và số dư/allowance trước–sau. Minh chứng chỉ thu đúng số tiền phải trả; thiếu balance/allowance hoặc thanh toán lặp không được ghi nhận Paid.
    * **US-07 / BPG-13 – Mint Loyalty NFT:** Source code Loyalty NFT ERC-721, ABI, Contract Address trên Sepolia; dữ liệu tokenId và owner address truy vấn được. Minh chứng mint đúng một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD; không mint tại ngưỡng bằng/dưới 100 hoặc giao dịch thất bại.
    * **US-08 / BPG-14 – NFT Discount:** Interface kiểm tra NFT hợp lệ và logic tính giá gốc, chiết khấu, số tiền phải trả; giảm cố định 10% một lần cho ví đã có NFT trước thanh toán, Round Half Up đến hai chữ số thập phân, không cộng dồn. Minh chứng có/không có NFT và Checkout khớp kết quả Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** MyUSD và Loyalty NFT ABI/Contract Address; interface balanceOf, allowance, transferFrom, kiểm tra quyền sở hữu NFT và mint; quy ước decimals, tính chiết khấu, số tiền thực trả và điều kiện thưởng. Logic tích hợp trong PaymentGateway do EPIC-01/02 phối hợp, không tính giảm giá hai lần.
    * **Cho EPIC-03 (BPG-7):** Token/NFT ABI và địa chỉ contract; interface đọc balance, allowance, sở hữu NFT; quy ước approve cho PaymentGateway, cách hiển thị số tiền phải trả do Smart Contract xác định và thông tin NFT nhận được.
    * **Cho EPIC-04 (BPG-8), qua dữ liệu thanh toán đã xác minh của EPIC-01/03:** Giá trị chiết khấu và số tiền thực trả dùng trên Receipt; không lấy số tiền từ dữ liệu hiển thị chưa xác nhận.
    * **Cho EPIC-05/06:** Địa chỉ contract, ví/token thử nghiệm, kết quả test ERC-20, NFT và discount, Transaction Hash minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface ERC-20/NFT, thông số token và quy ước tính tiền theo BPG-31; cung cấp ABI, địa chỉ Sepolia và dữ liệu ví thử nghiệm sau deploy. Không gửi Private Key/Seed Phrase. Tên hàm mint và interface chi tiết thống nhất với EPIC-01; không bổ sung chức năng Faucet, Burn hoặc ưu đãi ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-11: Faucet, burn token, quản lý nguồn cung nâng cao.
    * BPG-13: Soulbound NFT (cấm chuyển nhượng), khôi phục NFT khi mất ví, NFT marketplace.
    * BPG-14: Nhiều chương trình ưu đãi hoặc tỷ lệ chiết khấu tùy chỉnh.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-04.md
    # EPIC-04 | IPFS Storage & Access Control
    
    ## Mục tiêu
    
    Lưu và truy xuất hóa đơn/biên lai/tài liệu người bán bằng IPFS, đồng thời áp dụng RBAC bảo vệ quyền xem tài nguyên.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-13: Upload Digital Invoice & Merchant Profile
    * US-14: Generate & Upload Payment Receipt PDF
    * US-15: Retrieve Invoice & Receipt From IPFS
    * US-16: Role-Based Access & Sensitive Data Protection
    
    ## Hoàn thành khi
    
    IPFS chứa đủ ba loại dữ liệu: Invoice JSON, Receipt PDF, Merchant Profile; demo upload và retrieve; có kiểm soát quyền theo vai trò và mã hóa dữ liệu nhạy cảm trước khi đưa lên IPFS.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 3 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Digital Invoice, Payment Receipt và Merchant Profile phải liên kết đúng tài nguyên thông qua CID.
    * **BR02:** Mỗi hóa đơn thanh toán thành công có một biên lai chính thức. Lỗi IPFS không làm thay đổi kết quả thanh toán Blockchain.
    * **BR03:** Dữ liệu nhạy cảm phải được mã hóa trước khi lưu lên IPFS. Không công khai khóa giải mã.
    * **BR04:** Quyền truy cập tài nguyên riêng tư được xác định dựa trên quyền sở hữu ví, vai trò và quan hệ với tài nguyên.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-13 / BPG-19 – Upload Digital Invoice & Merchant Profile:** Digital Invoice JSON chứa mặt hàng, số lượng, đơn giá; Merchant Profile chứa thông tin nhận diện và chính sách hoàn tiền. Chức năng upload IPFS, CID hợp lệ và mapping CID đúng invoiceId/Merchant; truy xuất đúng nội dung, không lưu dữ liệu cá nhân nhạy cảm dưới dạng plaintext.
    * **US-14 / BPG-20 – Generate & Upload Receipt:** Module tự động tạo Payment Receipt PDF từ giao dịch đã xác minh thành công, chứa tối thiểu invoiceId, giá gốc, chiết khấu, số thực trả và Transaction Hash. PDF được mã hóa trước upload, có Receipt CID và mapping đúng hóa đơn. Mỗi hóa đơn thanh toán thành công có một biên lai chính thức; Event lặp không tạo bản sao; lỗi IPFS không đảo ngược thanh toán.
    * **US-15 / BPG-21 – Retrieve Documents:** Chức năng/API đọc đúng CID, truy xuất Invoice JSON, Receipt PDF, Merchant Profile; giải mã khi có quyền, hỗ trợ xem/tải PDF và lịch sử hóa đơn của Customer thực tế đã thanh toán; thông báo lỗi thiếu CID/file hoặc tải thất bại.
    * **US-16 / BPG-22 – RBAC & Sensitive Data Protection:** Ma trận quyền Merchant/Customer theo từng tài nguyên; cơ chế xác minh chữ ký sở hữu ví, kiểm tra quan hệ với hóa đơn, mã hóa/giải mã và từ chối truy cập trái phép. Có minh chứng truy cập được phép/bị từ chối và không thể đọc plaintext nhạy cảm chỉ bằng CID; không công khai khóa giải mã.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-03 (BPG-7):** Document API/Interface cho upload Invoice/Profile, truy xuất thông tin được phép công khai trước thanh toán, xem lịch sử và tải biên lai theo quyền; CID hoặc tham chiếu tài nguyên, kết quả truy xuất, trạng thái có/không có biên lai và thông báo lỗi. Quy ước request/response, xác thực chữ ký ví, permission denied và dữ liệu tài liệu đã giải mã chỉ cung cấp cho người có quyền.
    * **Phối hợp EPIC-01/03:** Quy ước mapping invoiceId/Merchant với Invoice CID, Receipt CID và Profile CID. Nhận dữ liệu on-chain đã xác minh để tạo Receipt, đối chiếu Merchant sở hữu và Customer đã thanh toán. Không yêu cầu PaymentGateway chờ upload IPFS mới được Paid hoặc Withdrawn.
    * **Cho EPIC-05/06:** Ba loại tài liệu mẫu, CID và minh chứng upload/retrieve, PDF mở được có Transaction Hash, kết quả kiểm thử mã hóa/RBAC, xử lý Event lặp và lỗi IPFS; không đưa secret hoặc khóa giải mã vào minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước schema Invoice/Profile/Receipt, quy ước CID mapping, ma trận quyền và Document API contract để EPIC-03 tích hợp với mock data. Sau khi triển khai, cung cấp API hoạt động và CID mẫu trên IPFS cùng hướng dẫn kiểm thử theo quyền. Vị trí lưu mapping, tên endpoint và kỹ thuật triển khai cụ thể thống nhất theo BPG-31; không bổ sung nghiệp vụ ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-19: Ràng buộc độ dài từng trường dữ liệu và quản lý phiên bản hồ sơ nâng cao.
    * BPG-20: Retry tự động đúng 3 lần, trạng thái Receipt chi tiết.
    * BPG-21: Search/filter/pagination lịch sử.
    * BPG-22: Thời hạn nonce 5 phút/session 60 phút cố định, quản lý và xoay vòng khóa nâng cao. Xác thực quyền sở hữu ví, chống phát lại chữ ký, bảo vệ khóa và RBAC cơ bản vẫn thuộc MVP.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-05.md
    # EPIC-05 | Integration, Security & Testing
    
    ## Mục tiêu
    
    Kiểm thử điều kiện nghiệp vụ, bảo mật và tích hợp E2E để đảm bảo demo thanh toán chính xác, ổn định.
    
    ## Mô tả
    
    Epic kiểm thử tích hợp và nghiệp vụ theo Business Rules của EPIC-01 đến EPIC-04; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-17: Payment & Withdrawal Negative Tests
    * US-18: End-to-End Payment Flow
    * US-19: Token, NFT, IPFS & RBAC Integration Tests
    * US-20: Testnet Demo Data & Evidence
    
    ## Hoàn thành khi
    
    Test đủ luồng tích cực/tiêu cực và các chức năng rubric; lưu bằng chứng chạy thật trên testnet; mục tiêu 0 lỗi giao dịch trong demo (rubric cho phép tối đa 1).
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Đảm bảo chất lượng cho Tiêu chí 1–4.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-5/BPG-23–26: Số lượng test case cố định và số lần diễn tập bắt buộc; CI/CD nâng cao. Vẫn kiểm thử đầy đủ BR/AC hiện hành và lưu minh chứng.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-06.md
    # EPIC-06 | Documentation, Presentation & Demo
    
    ## Mục tiêu
    
    Hoàn thiện báo cáo, slide và minh chứng demo đúng quy định Rubik.xlsx, có liên hệ giá trị thanh toán xuyên biên giới.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-21: Technical Report & Architecture
    * US-22: Word Report Format & References
    * US-23: Presentation Slides
    * US-24: Final Demo & Rubric Checklist
    
    ## Hoàn thành khi
    
    Báo cáo và slide không lỗi chính tả; hình/bảng có caption; có bảng chữ viết tắt, tài liệu tham khảo; font Word >14 và slide >18; màu tương phản; nếu dùng video phải có caption; đối chiếu tất cả 5 nhóm tiêu chí.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 5 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Word và Slide phải đáp ứng đầy đủ yêu cầu định dạng trong Rubik.xlsx.
    * **BR02:** Báo cáo, kiểm thử và Demo phải có minh chứng thực tế. Video nếu sử dụng phải có Caption.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-27: Bắt buộc đủ 5 sơ đồ kỹ thuật.
    * BPG-28: Giãn dòng, font family cụ thể, chuẩn IEEE bắt buộc.
    * BPG-29: Bắt buộc 15 slide.
    * BPG-30: Bộ tài liệu bàn giao mở rộng. Vẫn tuân thủ đầy đủ Rubik và yêu cầu chính thức của giảng viên.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\EPIC-03.md
    # EPIC-03 | Frontend DApp & Web3 Integration
    
    ## Mục tiêu
    
    Xây dựng Merchant Dashboard và Customer Checkout, kết nối ví và đồng bộ trạng thái thanh toán từ Blockchain.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-09: Merchant Dashboard & Payment Link/QR
    * US-10: Checkout Page & MetaMask
    * US-11: Web3.py Payment API & Event Listener
    * US-12: Transaction Status & Error Handling
    
    ## Hoàn thành khi
    
    Giao diện demo ba nghiệp vụ on-chain createInvoice, payInvoice, withdrawFunds, đọc dữ liệu và hiển thị trạng thái. Ứng dụng chỉ xác nhận Paid sau khi xác minh giao dịch thành công; luồng demo ổn định, bảo vệ dữ liệu nhạy cảm nếu phát sinh.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 2 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Người dùng kết nối và ký giao dịch bằng MetaMask. Không thu thập Private Key hoặc Seed Phrase.
    * **BR02:** Blockchain là nguồn dữ liệu chính. Web3.py đồng bộ trạng thái dựa trên giao dịch đã được xác minh thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-09 / BPG-15 – Merchant Dashboard:** Giao diện kết nối ví, nhập Order ID và danh sách mặt hàng (số lượng, đơn giá), tính tổng tiền, tạo hóa đơn on-chain; hiển thị invoiceId, số tiền/trạng thái, Payment Link hoặc QR dẫn đúng Checkout; chức năng rút tiền cho Merchant có quyền.
    * **US-10 / BPG-16 – Checkout & MetaMask:** Trang Checkout đọc đúng hóa đơn, giá gốc, chiết khấu, số tiền phải trả và trạng thái; kết nối MetaMask, approve khi cần và ký payInvoice; thông báo lỗi rõ ràng. Không thu thập Private Key/Seed Phrase.
    * **US-11 / BPG-17 – Web3.py Payment API & Event Listener:** Source code Payment API đọc hóa đơn/trạng thái từ Sepolia; listener xử lý receipt/log InvoicePaid của đúng contract, xác minh invoiceId và giao dịch thành công; dữ liệu thanh toán đã xác minh cho các module khác; xử lý Event lặp không tạo hành động/biên lai trùng.
    * **US-12 / BPG-18 – Transaction Status & Error Handling:** Giao diện trạng thái hóa đơn Unpaid/Paid/Withdrawn tách khỏi trạng thái giao dịch Pending/thành công/thất bại; Transaction Hash khi có, liên kết explorer, thông báo lỗi và đồng bộ lại khi refresh.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** Luồng UI gọi createInvoice/payInvoice/withdrawFunds theo ABI đã thống nhất; dữ liệu đầu vào tạo hóa đơn gồm Order ID, tổng tiền hợp lệ và ví ký giao dịch. Kết quả được đọc lại từ Blockchain, không tự gán Paid.
    * **Cho EPIC-02 (BPG-6):** Luồng kết nối ví, đọc balance/allowance và trạng thái sở hữu NFT, approve cho đúng PaymentGateway và thanh toán theo số tiền Smart Contract xác định.
    * **Cho EPIC-04 (BPG-8):** Dữ liệu Digital Invoice gồm Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng tiền và tham chiếu invoiceId/Merchant để liên kết CID; luồng truyền tham chiếu hóa đơn và ví cho truy xuất tài liệu. Sau khi xác minh thanh toán, chuyển dữ liệu invoiceId, Merchant, Customer, giá gốc, chiết khấu, số thực trả và Transaction Hash từ Blockchain cho module Receipt; chỉ kích hoạt tạo biên lai khi giao dịch hợp lệ. Phối hợp EPIC-04 về giao diện lịch sử, xem/tải tài liệu và xác thực chữ ký ví.
    * **Cho EPIC-05/06:** DApp chạy được, luồng demo Merchant/Customer, API và minh chứng giao dịch/trạng thái/lỗi.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước API contract (request, response, lỗi và cấu trúc dữ liệu thanh toán đã xác minh), schema Digital Invoice và quy ước tích hợp listener/Receipt theo BPG-31. Có thể phát triển UI bằng mock ABI/API rồi thay bằng ABI, địa chỉ và API thực khi EPIC-01/02/04 bàn giao. Tên endpoint và schema chi tiết do nhóm thống nhất, không phải AC mới. EPIC-03 phụ trách xác minh/dữ liệu thanh toán; EPIC-04 phụ trách tạo, bảo vệ và truy xuất tài liệu.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-15: Search, filter, pagination, tải QR PNG, dashboard thống kê nâng cao.
    * BPG-16: Tối ưu Checkout và trải nghiệm nâng cao.
    * BPG-17: Bắt buộc đúng 2 confirmations, checkpoint/backfill và xử lý reorg nâng cao.
    * BPG-18: Lịch sử giao dịch chi tiết, hiển thị phí gas, xử lý giao dịch dropped/replaced nâng cao.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US09-BPG-15.md
    # [US-09] Merchant Dashboard & Payment Link/QR – Trang người bán
    
    ## 1. User Story
    
    Là Merchant, tôi muốn quản lý hóa đơn, tạo QR hoặc đường dẫn thanh toán để gửi cho Customer.
    
    ## 2. Mô tả chức năng
    
    Xây dựng Merchant Dashboard hiển thị hóa đơn và trạng thái; Merchant nhập mã đơn hàng và danh sách mặt hàng để tính tổng tiền, tạo hóa đơn bằng createInvoice() và chia sẻ link/QR dẫn đến đúng invoiceId. Chức năng rút tiền chỉ dành cho Merchant sở hữu hóa đơn đã Paid và chưa rút.
    
    ## 3. Flow
    
    1. Merchant kết nối ví và mở Dashboard.
    2. Nhập mã đơn hàng, mặt hàng, số lượng và đơn giá; kiểm tra tổng giá trị mặt hàng khớp số tiền hóa đơn rồi ký giao dịch tạo hóa đơn.
    3. Sau giao dịch thành công, Dashboard hiển thị invoiceId, trạng thái Unpaid, link hoặc mã QR tương ứng.
    4. Merchant xem hóa đơn của mình và rút tiền nếu đủ điều kiện theo BR của EPIC-01.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Merchant tạo được hóa đơn qua Dashboard và gửi giao dịch on-chain; tổng giá trị các mặt hàng (số lượng × đơn giá) phải khớp số tiền hóa đơn.
    * **AC02:** Link/QR chứa đúng tham chiếu hóa đơn và mở được Checkout tương ứng.
    * **AC03:** Dashboard đọc, hiển thị chính xác trạng thái và số tiền từ contract.
    * **AC04:** Chỉ ví Merchant hợp lệ được thực hiện rút tiền qua UI; sai quyền được xử lý rõ ràng.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US10-BPG-16.md
    # [US-10] Checkout Page & MetaMask – Trang thanh toán
    
    ## 1. User Story
    
    Là Customer, tôi muốn mở trang Checkout, xem hóa đơn và ký thanh toán qua MetaMask để trả tiền cho Merchant.
    
    ## 2. Mô tả chức năng
    
    Trang Checkout hiển thị mã đơn, Merchant, số tiền, giảm giá nếu có và trạng thái hóa đơn. Kết nối MetaMask để thực hiện approve (ERC-20) và payInvoice.
    
    ## 3. Flow
    
    1. Customer mở link/QR hóa đơn.
    2. Trang tải thông tin hóa đơn từ contract và kiểm tra trạng thái; chỉ hóa đơn tồn tại, Unpaid được thanh toán.
    3. Customer kết nối MetaMask, xem số tiền phải trả sau chiết khấu theo Smart Contract và cấp quyền MyUSD nếu allowance chưa đủ.
    4. Customer nhấn Pay Now và ký giao dịch.
    5. Trang theo dõi kết quả; chỉ xác nhận Paid khi giao dịch thành công.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Checkout đọc được dữ liệu hóa đơn trực tiếp từ blockchain.
    * **AC02:** Chỉ cho phép thanh toán hóa đơn tồn tại và có trạng thái Unpaid; hiển thị đúng số tiền phải trả sau chiết khấu theo Smart Contract.
    * **AC03:** MetaMask xác nhận giao dịch, frontend không thu thập private key hoặc seed phrase.
    * **AC04:** Nếu từ chối ký, sai mạng hoặc không đủ số dư, trang báo lỗi rõ ràng mà không đánh dấu Paid.
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US11-BPG-17.md
    # [US-11] Web3.py Payment API & Event Listener – API và sự kiện
    
    ## 1. User Story
    
    Là Developer, tôi muốn Web3.py kết nối PaymentGateway và theo dõi InvoicePaid để đồng bộ kết quả on-chain với ứng dụng.
    
    ## 2. Mô tả chức năng
    
    Xây dựng API đọc thông tin hóa đơn/trạng thái và Event Listener đọc transaction receipt hoặc logs của Smart Contract. Backend chỉ đánh dấu thanh toán sau khi xác nhận giao dịch thành công.
    
    ## 3. Flow
    
    1. Frontend yêu cầu dữ liệu hóa đơn từ Payment API.
    2. Web3.py đọc contract qua Ethereum RPC.
    3. Sau khi Customer gửi giao dịch, listener lấy receipt/log InvoicePaid.
    4. Backend kiểm tra đúng contract, invoiceId và giao dịch thành công.
    5. API trả trạng thái để Dashboard/Checkout cập nhật.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** API đọc được thông tin hóa đơn và trạng thái từ blockchain.
    * **AC02:** Listener nhận, phân tích đúng Event InvoicePaid của contract đã triển khai.
    * **AC03:** Không ghi nhận Paid đối với giao dịch pending, failed hoặc không thuộc contract.
    * **AC04:** Xử lý lại một Event không tạo biên lai/hành động trùng (idempotency).
    
    
    ### FILE: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US12-BPG-18.md
    # [US-12] Transaction Status & Error Handling – Trạng thái giao dịch
    
    ## 1. User Story
    
    Là người dùng, tôi muốn thấy trạng thái và lỗi giao dịch rõ ràng để biết hóa đơn đã thanh toán thành công hay chưa.
    
    ## 2. Mô tả chức năng
    
    Frontend hiển thị riêng trạng thái hóa đơn (Unpaid, Paid, Withdrawn) và trạng thái giao dịch (Pending, thành công, thất bại/từ chối). Dữ liệu đồng bộ từ contract/Web3.py, hiển thị Transaction Hash khi có và cho phép tra cứu lại.
    
    ## 3. Flow
    
    1. Người dùng gửi yêu cầu tạo/thanh toán/rút tiền.
    2. Giao diện hiển thị Pending khi chờ xác nhận.
    3. Listener hoặc truy vấn receipt xác minh kết quả giao dịch và đọc trạng thái hóa đơn từ Blockchain; Pending không đồng nghĩa Paid.
    4. Người dùng xem thông báo thành công/thất bại và liên kết explorer.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Trạng thái hiển thị không đánh đồng Pending với Paid.
    * **AC02:** Giao dịch thành công có Transaction Hash và trạng thái khớp blockchain.
    * **AC03:** Các lỗi revert, từ chối ví, sai mạng và RPC được thông báo dễ hiểu.
    * **AC04:** Refresh trang vẫn lấy lại trạng thái on-chain đúng, không thanh toán lặp.
    
    ✓ • 451ms

## Activity

    $ Get-Content -LiteralPath docs/local/architecture/integration-contracts.md,docs/local/architecture/system-architecture.md -Encoding UTF8
    # Phase 3 — Integration Contracts
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-INT / Hợp đồng tích hợp ở mức ngữ nghĩa |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Đầu mối tích hợp EPIC-01–04 theo BPG-31; cá nhân TBD |
    | Nguồn / upstream | [Danh mục 11 nguồn](../business-rules.md#1-căn-cứ-và-cách-đọc), snapshot không ghi version |
    | Change log | 0.1: inventory interface, dữ liệu và khoảng trống; chưa chốt wire contract |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). BPG-31 DoD03 yêu cầu giao diện đủ để phát triển độc lập; tài liệu hiện chỉ xác nhận ngữ nghĩa có căn cứ. Không có ABI, OpenAPI hoặc JSON Schema được nhóm duyệt trong nguồn.
    
    ## 1. Network, RPC và artifacts
    
    | Hạng mục | Trạng thái / trách nhiệm |
    |---|---|
    | Network | Confirmed: Ethereum Sepolia (EPIC-01 BR01); giá trị chain ID cấu hình và explorer base URL chưa được nguồn bàn giao, TBD |
    | RPC | Confirmed: Web3.py đọc qua Ethereum RPC (BPG-17); URL/provider/transport/credentials/quota TBD, BPG-31/32 |
    | PaymentGateway | ABI + Contract Address + phiên bản deployment TBD; EPIC-01, BPG-5 |
    | MyUSD / Loyalty NFT | ABI + Contract Address + decimals/thông số thực tế TBD; EPIC-02, BPG-11/13 |
    | Interface versioning | Version ABI/API/schema, vị trí artifact, người duyệt và cách cập nhật TBD; BPG-31 DoD04 |
    
    Không có địa chỉ/endpoint giả dùng như artifact thật. Các thông số 18 decimals, 10 triệu token, 10.000 MYUSD/ví, Pinata/AES-256-GCM chỉ là Proposed trong BPG-31.
    
    ## 2. Input/Output giữa Epic — Confirmed về nội dung
    
    | Producer → consumer | Input / output nghiệp vụ | Jira / nguồn |
    |---|---|---|
    | 03 → 01 | Ý định tạo: Order ID, tổng tiền hợp lệ, ví Merchant ký; pay: tham chiếu invoice và ví Customer; withdraw: invoice và ví Merchant | EPIC-03 output B; BPG-2–4/15–16. Đây không phải danh sách ABI parameters |
    | 01 → 03 | invoiceId, Order ID, Merchant, giá gốc, trạng thái; số phải trả, kết quả payment/withdraw; ABI/address/Event | EPIC-01 output A/B; BPG-2–5 |
    | 02 → 03 | ABI/address token/NFT, balance/allowance/NFT ownership, tiền do contract quyết định, NFT nhận được | EPIC-02 output B; BPG-11–14 |
    | 03 → 02/01 | Customer approve đúng PaymentGateway khi allowance thiếu; pay theo giá contract | BPG-12/16; không gọi transferFrom từ UI thay Gateway |
    | 03 → 04 | Order ID, items/số lượng/đơn giá/tổng; invoiceId/Merchant để mapping; payment đã xác minh gồm invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, tx hash | EPIC-03 output B; BPG-19/20 |
    | 04 → 03 | CID/tham chiếu, dữ liệu công khai được phép, trạng thái có/không Receipt, tài liệu theo quyền, lịch sử Customer và lỗi | EPIC-04 output B; BPG-19–22 |
    | 03 → 05/06 | DApp/API, luồng demo, dữ liệu và minh chứng tx/trạng thái/lỗi, không secret | EPIC-03 output B; EPIC-05/06 |
    
    ## 3. Smart Contract Functions và Events
    
    | Interface được nguồn xác nhận | Input/output ngữ nghĩa | ABI và điểm TBD |
    |---|---|---|
    | createInvoice() | Tạo invoice theo Order ID/tổng tiền/ví Merchant; đọc lại invoiceId, Unpaid | Tham số, kiểu, return, cách lấy ID qua dữ liệu hoặc Event; BPG-2/15 |
    | payInvoice() | Thanh toán invoice tồn tại Unpaid bằng MyUSD; kết quả Paid, Customer, thực thu, hash và InvoicePaid | Tham số/return/revert; tích hợp discount/mint; BPG-3/12–14/16 |
    | withdrawFunds() | Merchant sở hữu rút toàn bộ thực thu một lần sau Paid; đọc Withdrawn, còn rút 0 | Tham số/return/revert; Event tên cụ thể không bắt buộc; BPG-4/15 |
    | Đọc invoice và số phải trả | invoiceId; giá gốc, Merchant/Order ID/trạng thái; giá theo Customer/NFT | Tên hàm, kiểu ID, enum encoding, quote theo ví, Customer/discount thực tế lấy ở đâu; BPG-5/14/16 |
    | ERC-20 balanceOf, allowance, approve, transferFrom | Đọc token/owner/spender; UI approve PaymentGateway; Gateway thu đúng tiền | ABI/types/units, giá trị approve nhóm thống nhất; BPG-11/12 |
    | Kiểm tra NFT và mint | Đọc sở hữu hợp lệ, mint theo thực trả >100 | Interface cụ thể, mint/ownership, cách lấy tokenId; BPG-13/14; không thêm tên hàm bắt buộc |
    | InvoicePaid | Bằng chứng payment đúng contract/invoiceId kèm receipt thành công | Signature, indexed fields, kiểu trường/topics và version TBD; BPG-3/17 |
    
    Các tên có dấu () mô tả nghiệp vụ theo nguồn, không khẳng định hàm không tham số. Không bắt buộc thêm InvoiceCreated/Withdrawn Event. Trường Receipt không có trong InvoicePaid phải đọc từ on-chain tương ứng (EPIC-01 output B); vị trí và cách giữ dữ liệu lịch sử cần chốt Q-03.
    
    ## 4. API Request/Response
    
    Các dòng sau là **Confirmed về nhu cầu dữ liệu**, không phải endpoint/schema wire đã chốt. Method/path, status HTTP, tên field, kiểu/required/null, pagination và lỗi code chưa có trong nguồn. Không thêm pagination vào MVP.
    
    | Giao tiếp | Request ngữ nghĩa | Response ngữ nghĩa / lỗi nguồn |
    |---|---|---|
    | UI → Payment API: đọc invoice | Tham chiếu invoice; ngữ cảnh Customer nếu đọc giá theo NFT | Dữ liệu invoice/trạng thái từ chain, giá phải trả theo contract; không tồn tại/RPC lỗi (BPG-16–18) |
    | UI → Payment API: theo dõi kết quả | Tx hash khi đã có và tham chiếu invoice; cách gửi/query TBD | Pending hoặc kết quả xác minh, invoice state và hash; failed/wrong contract/invoice không được Paid (BPG-17/18) |
    | UI → Document module: Invoice/Profile upload | Dữ liệu Invoice/Profile, ví và bằng chứng quyền theo giao thức TBD | CID/tham chiếu mapping đúng hoặc lỗi upload/permission (BPG-19/22) |
    | Payment verifier → Receipt module | Payment đã xác minh tại §5 | Kết quả có/không Receipt và tham chiếu/CID hoặc lỗi; cơ chế gọi/ack TBD (BPG-17 AC04; BPG-20) |
    | UI → Document module: đọc công khai | Tham chiếu invoice/Merchant | Chỉ thông tin được phép trước trả tiền, không cấp plaintext riêng tư (BPG-31) |
    | UI ↔ Document module: xác thực và xem/tải/lịch sử | Bằng chứng ký ví, tài nguyên; giao thức challenge/nonce TBD | Nội dung được phép/Receipt PDF/lịch sử Customer; permission denied, thiếu CID/file, tải lỗi (BPG-21/22) |
    
    Không suy diễn request từ browser là payment đã xác minh. Payment API xác minh; Document module xác thực nguồn bàn giao nội bộ và quyền truy xuất theo interface cần thống nhất Q-04/08. UI không nhận khóa giải mã công khai.
    
    ## 5. Data Schema — từ điển dữ liệu, chưa phải JSON Schema
    
    | Nhóm | Nội dung bắt buộc về mặt nghiệp vụ theo nguồn | Chưa thống nhất |
    |---|---|---|
    | Invoice on-chain | invoiceId, Order ID, Merchant, tiền gốc, trạng thái; BPG-2 | ABI/types/encoding/read interface |
    | Digital Invoice | Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng; tham chiếu invoiceId/Merchant để link CID; EPIC-03 output B, BPG-19 | Tên thuộc tính item, kiểu tiền/số lượng, required/null, thời điểm upload/mapping |
    | Giá / quote | Giá gốc, discount, số phải trả theo contract và ví Customer; BPG-14/16 | Discount biểu diễn tỷ lệ hay số tiền hoặc cả hai, units/rounding mapping |
    | Payment đã xác minh | invoiceId, Merchant, Customer thực trả, giá gốc, discount, số thực trả, transaction hash; EPIC-03 output B | Wire types, nguồn từng field, version và định danh chống trùng; không lấy quote hiện tại thay giá trị lúc trả |
    | Receipt | PDF tối thiểu invoiceId, giá gốc, discount, thực trả, hash; Receipt CID liên kết đúng invoice; BPG-20 | Interface metadata/schema, mapping và cơ chế giữ một bản chính thức |
    | Merchant Profile | Nhận diện Merchant, chính sách hoàn tiền; Profile CID; BPG-19 | Fields chi tiết và phân loại công khai/nhạy cảm; chính sách không thêm nghiệp vụ refund |
    | CID mapping | Invoice CID, Receipt CID, Profile CID đúng invoiceId/Merchant; EPIC-04 BR01 | Nơi lưu, quyền cập nhật, tính nhất quán; không mặc định on-chain |
    | Trạng thái | Invoice: Unpaid/Paid/Withdrawn; tx: Pending/thành công/thất bại hoặc từ chối; Receipt: có/không | Enum wire và trạng thái chưa đọc được; không phát minh Receipt lifecycle chi tiết |
    
    Không thể chốt schema máy đọc khi chưa có ID encoding, decimals, tiền theo đơn vị nhỏ nhất, định dạng địa chỉ/hash, nullability và error envelope. Round Half Up 2 chữ số là Confirmed; token 18 decimals chỉ Proposed. Tổng mặt hàng phải khớp invoice (BPG-15 AC01); quy tắc đầu vào chi tiết đang On Hold không được tự bổ sung.
    
    ## 6. Xác minh và chống trùng
    
    **Confirmed:** BPG-17 AC02–04 yêu cầu receipt/log InvoicePaid đúng contract, đúng invoiceId và giao dịch thành công; pending/failed/sai contract không Paid. Invoice state đọc lại on-chain; dữ liệu đã xác minh mới chuyển Receipt. BPG-20 yêu cầu một Receipt chính thức; EPIC-04 BR02 tách lỗi IPFS khỏi payment.
    
    **TBD:** cách đối chiếu receipt/log/transaction, nơi lưu tiến độ xử lý/chống trùng, định danh event, ranh giới retry/ack khi listener restart hoặc PDF/upload lỗi, cách bảo đảm dữ liệu gắn deployment/network. Các cơ chế này phục vụ AC hiện hành; không đồng nghĩa bắt buộc checkpoint/backfill/reorg nâng cao hoặc đúng 2 confirmations. Chưa chọn queue/database hoặc khóa idempotency cụ thể.
    
    ## 7. Review, validation và các vấn đề cần xác nhận
    
    Đây là danh sách câu hỏi thiết kế, **không phải BR/AC mới hoặc Implementation Plan**. Mỗi mục ở bản 0.1, trạng thái chưa giải quyết; owner là vai trò đề nghị xác nhận, cá nhân TBD.
    
    | ID / mức | Nguồn, kỳ vọng so với quan sát | Tác động / nội dung cần xác nhận | Owner / kết quả |
    |---|---|---|---|
    | Q-01 / blocker | BPG-31 DoD01/04: cần đồng thuận; nguồn chỉ nêu stack đề xuất | Nhóm chốt stack/version, owner, phiên bản interface và người duyệt; Solidity/Sepolia/MetaMask/Web3.py có căn cứ riêng, không biến toàn stack thành Confirmed | 4 thành viên / BLOCKED |
    | Q-02 / blocker | BPG-5/11/13, BPG-31 DoD03: cần ABI/deployment; chưa có artifacts | Bàn giao ABI/signatures/Event/indexed fields, invoice ID/status encoding, ba addresses, network config/RPC/explorer; môi trường theo BPG-32 chưa có nguồn | EPIC-01/02, BPG-32 / BLOCKED |
    | Q-03 / blocker | BPG-12/14/20: tiền phải khớp; chưa có quy ước wire/on-chain | Chốt decimals/units/rounding, nguồn từng field receipt, cách đọc giá và Customer tại thời điểm thanh toán, NFT interface; không dùng quote sau payment để tái tính lịch sử | EPIC-01/02/03/04 / BLOCKED |
    | Q-04 / blocker | EPIC-03/04 output C: cần API/schema sớm; nguồn chưa có wire contract | Chốt method/path, types/required/null, error codes, auth nội bộ, dữ liệu payment, Invoice/Profile/Receipt schemas, cách frontend theo dõi tx | EPIC-03/04 / BLOCKED |
    | Q-05 / major | BPG-16 AC01 đọc trực tiếp; BPG-17 flow 1 qua API; hai đường chưa phân vai | Proposed: Checkout đọc trực tiếp bằng wallet/read provider, API cấp trạng thái đã xác minh; phương án API-only cần làm rõ AC01 trước khi chọn. Chốt nguồn hiển thị khi dữ liệu tạm lệch; chi phí là hai đường cần đồng bộ | EPIC-03 / BLOCKED, cần review |
    | Q-06 / blocker | BPG-17 AC04 và BPG-20: chống trùng cả hai phía; thiếu cơ chế | Proposed: thống nhất định danh payment/event và mapping Receipt chính thức giữa hai module. Chọn nơi giữ trạng thái, ack/retry và khôi phục sau lỗi; không mặc định số retry hay queue. Tránh bỏ sót Receipt sau khi đã đánh dấu event xử lý | EPIC-03/04 / BLOCKED |
    | Q-07 / major | BPG-15/18: create/withdraw/refresh đúng chain; chưa có read/lookup interface | Chốt cách lấy invoiceId sau create, liệt kê invoice Merchant, khôi phục tx hash/status sau refresh và nhận lỗi revert; Event thêm tên cụ thể không bắt buộc | EPIC-01/03 / BLOCKED |
    | Q-08 / blocker | BPG-19–22: quyền/chống replay/mã hóa bắt buộc; chi tiết chưa bàn giao | Chốt ma trận tài nguyên/vai trò, trường công khai Checkout, challenge/signature/session/chống replay, giữ khóa, CID mapping, thứ tự upload/link Invoice. Không áp TTL 5/60 phút hoặc AES như đã duyệt | EPIC-04 phối hợp 03 / BLOCKED |
    | Q-09 / major | BPG-21 cần lịch sử tài liệu; BPG-18 hoãn lịch sử giao dịch chi tiết | Không có mâu thuẫn trực tiếp; chốt UI/owner cho lịch sử hóa đơn của Customer thực trả, xem/tải PDF; giữ search/filter/pagination ngoài MVP | EPIC-03/04 / BLOCKED, cần review |
    | Q-10 / major | BPG-31 nhắc 17 BR/100 AC; bộ nguồn có 17 BR và chỉ 16 AC EPIC-03 | Đối chiếu Story liên Epic, BPG-32 và rubric gốc khi được cung cấp; không tuyên bố kiểm đủ 100 AC hoặc DoD hoàn tất | BA/nhóm và EPIC-05/06 / BLOCKED |
    
    Đã đối chiếu ngữ nghĩa với 11 nguồn và ba tài liệu Phase 3 còn lại: PASS về phạm vi/truy vết, không có mâu thuẫn BR/AC trực tiếp được chứng minh. API/ABI/schema thực thi và readiness tích hợp vẫn BLOCKED. Không có xác nhận bên ngoài repository hay kết quả kiểm thử runtime trong lần phân tích này.
    # Phase 3 — System Architecture
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-ARCH / Kiến trúc EPIC-03 và ranh giới tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò kiến trúc EPIC-03; cá nhân TBD |
    | Nguồn / upstream | Toàn bộ 11 file được liệt kê tại [business-rules](../business-rules.md) §1; nguồn không ghi version |
    | Change log | 0.1: kiến trúc logic và dependencies theo BR/AC hiện hành |
    
    Confirmed/Proposed/TBD theo [quy ước](../business-rules.md#1-căn-cứ-và-cách-đọc). Đây là thiết kế theo nguồn, chưa xác minh hệ thống đang chạy hoặc deployment.
    
    ## 1. Tech Stack
    
    | Thành phần | Confirmed theo nguồn | Proposed trong BPG-31 | Chưa thống nhất / TBD |
    |---|---|---|---|
    | Network / contract | Ethereum Sepolia; PaymentGateway bằng Solidity (EPIC-01 mục tiêu); MyUSD ERC-20, Loyalty ERC-721 (EPIC-02) | Hardhat, OpenZeppelin | Version, build/deployment tooling, ABI, addresses |
    | Frontend / ví | DApp Dashboard/Checkout; MetaMask ký (EPIC-03 BR01) | React, Vite, ethers.js | Nhóm chấp thuận, versions, URL và cấu hình |
    | Payment backend | Web3.py, Python theo công nghệ Web3.py của BPG-17 | FastAPI | Framework API, versions, RPC provider/URL, hosting |
    | Documents / IPFS | IPFS, Invoice JSON, Receipt PDF, mã hóa và RBAC (EPIC-04) | Pinata, AES-256-GCM | PDF tooling, pinning/gateway, khóa và mapping storage |
    | Token config | MyUSD thử nghiệm; Round Half Up 2 chữ số (EPIC-02) | 18 decimals; supply 10 triệu; cấp 10.000 MYUSD/ví | Token decimals/supply/cấp thử nghiệm thực tế |
    
    Không suy diễn decimals của token bằng độ chính xác làm tròn giá. Solidity được nêu trong EPIC-01; toàn bộ gói stack BPG-31 vẫn chưa có bằng chứng bốn thành viên chấp thuận (DoD01). Không chọn thêm database, queue hoặc cơ chế hosting.
    
    ## 2. Kiến trúc logic
    
    Sơ đồ thể hiện trách nhiệm **Confirmed** theo EPIC-01–04/BPG-31, không thể hiện stack hay deployment đã được phê duyệt. Giao thức nội bộ/API chi tiết còn TBD.
    
    ```mermaid
    flowchart LR
      M[Merchant] --> UI
      C[Customer] --> UI
      subgraph E3[EPIC-03 - BPG-7]
        UI[Dashboard / Checkout]
        API[Web3.py Payment API]
        L[InvoicePaid Listener / verifier]
      end
      W[MetaMask]
      R[Sepolia RPC - provider TBD]
      subgraph CH[Sepolia]
        P[PaymentGateway - EPIC-01]
        T[MyUSD ERC-20 - EPIC-02]
        N[Loyalty NFT - EPIC-02]
      end
      subgraph E4[EPIC-04 - BPG-8]
        D[Document Interface / RBAC / encryption]
        PDF[Receipt PDF]
        MAP[CID mapping - storage TBD]
        I[IPFS]
      end
      UI -->|yeu cau ky| W
      W -->|gui giao dich qua provider| R
      UI -->|doc truc tiep - BPG-16 AC01| R
      UI -->|doc invoice / trang thai| API
      API -->|doc on-chain| R
      L -->|receipt / logs| R
      R --> P
      P -->|transferFrom| T
      P -->|kiem tra NFT / mint| N
      UI -->|Invoice / Profile / xem tai theo quyen| D
      L -->|payment da xac minh| PDF
      PDF --> D
      D --> MAP
      D -->|upload / retrieve| I
    ```
    
    UI có đường đọc trực tiếp theo BPG-16 AC01 và Payment API theo BPG-17 AC01. Cách điều phối hai đường là **Proposed** ở Q-05, không tự loại bỏ một AC. Blockchain là nguồn chính ở cả hai đường.
    
    ## 3. Vai trò và ranh giới
    
    | Thành phần / owner | Trách nhiệm Confirmed | Ranh giới |
    |---|---|---|
    | Dashboard, Checkout / EPIC-03 | Nhập/tính tổng mặt hàng, link/QR, wallet, approve/pay/withdraw, trạng thái/lỗi, tích hợp tài liệu; BPG-15/16/18 | Không tự quyết định discount, Paid hoặc quyền tài liệu |
    | MetaMask / ví người dùng | Ký giao dịch; ký chứng minh quyền ví khi truy xuất tài liệu; EPIC-03 BR01, BPG-22 | EPIC-03 không thu khóa/seed; ký thông điệp không đồng nghĩa thanh toán |
    | PaymentGateway / EPIC-01 | Vòng đời hóa đơn, quyền rút, thu đúng tiền, trả dữ liệu và InvoicePaid; BPG-2–5 | Contract thực thi invariant; UI chỉ phản ánh |
    | MyUSD, Loyalty / EPIC-02 phối hợp EPIC-01 | Balance/allowance, transferFrom, ưu đãi và mint; BPG-11–14 | Frontend đọc/approve, không mint hoặc tự tính số thu thay contract |
    | Payment API, verifier/listener / EPIC-03 | Đọc blockchain, xác minh đúng contract/invoiceId/thành công, dữ liệu payment đã xác minh và chống trùng; BPG-17 | Không sở hữu module tạo PDF, khóa mã hóa hoặc CID mapping |
    | Document Interface / EPIC-04 | Invoice/Profile upload, Receipt, CID, lịch sử Customer, kiểm quyền, ký ví/chống replay, mã hóa/giải mã; BPG-19–22 | CID không chứng minh quyền; không quyết định Paid |
    | EPIC-05 / BPG-9 | Kiểm thử tích hợp, bảo mật và bằng chứng BPG-23–26 | Không thay đổi BR/AC để đáp ứng thiết kế |
    | EPIC-06 / BPG-10 | Báo cáo, slide, demo và minh chứng BPG-27–30 | BPG-31 là thiết kế đầu dự án, không thay báo cáo US-21 |
    
    ## 4. Dependencies và trust boundaries
    
    | Quan hệ | Đầu vào cần bàn giao | Ảnh hưởng khi thiếu |
    |---|---|---|
    | EPIC-01 → 03 | ABI/address, invoice/status/read-price interface, InvoicePaid; BPG-2–5 | Chưa tích hợp contract thực |
    | EPIC-02 → 01/03 | Token/NFT ABI/address, decimals, quy ước tiền/NFT; BPG-11–14 | Chưa bảo đảm approve/giá hiển thị khớp chain |
    | EPIC-03 → 04 | Invoice data và payment đã xác minh; BPG-15/17 | Chưa tạo/link tài liệu và Receipt đúng |
    | EPIC-04 → 03 | Document API/schema, ma trận quyền, ký ví/CID; BPG-19–22 | Chưa tích hợp xem/tải/lịch sử tài liệu |
    | EPIC-03 → 05/06 | DApp/API và bằng chứng hash/trạng thái/lỗi | Chưa kiểm thử/demo thực tế |
    | BPG-31 / BPG-32 → các Epic | Đồng thuận stack/interface; môi trường BPG-32 chưa có tài liệu | Chưa chốt topology, RPC, URLs hoặc chạy thực |
    
    Browser và request là đầu vào chưa xác minh. Contract chịu trách nhiệm quyền tiền; Web3.py kiểm tra bằng chứng on-chain trước phát dữ liệu payment; Document module kiểm tra ví và quan hệ tài nguyên trước trả plaintext. RPC lỗi là chưa đọc được bằng chứng, không phải chứng cứ giao dịch thất bại. Các ranh giới này diễn giải EPIC-03 BR01–02, BPG-17 AC03 và EPIC-04 BR03–04, không bổ sung chính sách nghiệp vụ.
    
    ## 5. Chất lượng, vận hành và quyết định còn mở
    
    | Yêu cầu nguồn | Thành phần đáp ứng trong thiết kế | Giới hạn |
    |---|---|---|
    | BPG-17 AC03–04 | Verifier đúng contract/invoiceId/thành công; listener phối hợp Receipt chống trùng | Khóa chống trùng, lưu bền, retry chưa chốt Q-06 |
    | BPG-18 AC01–04 | UI tách trạng thái, hash/explorer, đọc lại khi refresh | Chưa chốt lỗi wire/API hoặc tx lookup Q-04/07 |
    | BPG-22 | Document RBAC, mã hóa và ký ví/chống replay | Ma trận quyền, challenge/session/khóa TBD Q-08 |
    | EPIC-04 BR02 | Tách kết quả payment khỏi upload IPFS | Cơ chế khôi phục lỗi tài liệu TBD, không bắt buộc retry 3 lần |
    | EPIC-05 mục hoàn thành | Bằng chứng testnet và demo mục tiêu 0 lỗi, rubric tối đa 1 | Đây không phải SLA production; không có NFR throughput/latency/SLA trong nguồn |
    
    **Proposed — phương án cần review:** giữ đường đọc trực tiếp Checkout và dùng Payment API cho kết quả đã xác minh (Q-05); phối hợp định danh xử lý payment/Receipt giữa EPIC-03/04 (Q-06). Lý do, lựa chọn cần nhóm quyết định và tác động nằm tại [integration §7](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa có quyết định kỹ thuật được chấp thuận để ghi nhận như ADR accepted.
    
    Deployment chỉ xác nhận network Sepolia theo yêu cầu. Frontend/API hosting, process listener, môi trường, secrets RPC và nơi lưu mapping đều TBD theo BPG-31/32. Không có bằng chứng service đang deployed. Đối chiếu nội dung kiến trúc với BR/AC: PASS trong phạm vi thiết kế; sẵn sàng tích hợp/triển khai: BLOCKED bởi Q-01–Q-08. Xem kết quả tổng hợp tại [business-rules §5](../business-rules.md#5-đối-chiếu-phase-3).
    ✓ • 239ms

## Activity

    $ Get-Content -LiteralPath docs/local/architecture/payment-workflow.md,docs/local/dependencies/BPG-31.md,docs/local/dependencies/EPIC-01.md,docs/local/dependencies/EPIC-02.md -Encoding UTF8
    # Phase 3 — Payment Workflow
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
    | Nguồn / upstream | [11 nguồn Phase 1–2](../business-rules.md#1-căn-cứ-và-cách-đọc), không ghi version |
    | Change log | 0.1: luồng Merchant/Customer, verification, Receipt và ngoại lệ |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). Luồng dưới đây mô tả hành vi **Confirmed**; thứ tự gọi/interface chưa có trong nguồn được ghi Proposed/TBD, không phải kế hoạch triển khai. ABI/API/data dictionary dùng chung tại [integration-contracts](integration-contracts.md).
    
    ## 1. Điều kiện và trạng thái
    
    Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).
    
    Approve, createInvoice, payInvoice và withdrawFunds là các giao dịch có kết quả riêng. Approve thành công không Paid; ký ví chứng minh sở hữu tài liệu cũng không Paid. Invoice status, transaction status và tình trạng có/không Receipt được hiển thị tách biệt (BPG-17/18; EPIC-04 BR02).
    
    ## 2. Merchant — Create Invoice
    
    1. Merchant kết nối MetaMask; nhập Order ID, mặt hàng, số lượng và đơn giá. Tổng mặt hàng khớp tiền invoice, tiền >0, Order ID duy nhất trong Merchant (BPG-15 AC01; EPIC-01 BR02). Quy tắc định dạng/độ chính xác đầu vào chưa chốt, không áp giới hạn On Hold.
    2. Merchant ký createInvoice theo ABI do EPIC-01 bàn giao. UI theo dõi Pending/hash khi có; từ chối/revert/RPC xử lý tại §6.
    3. Khi giao dịch thành công, đọc lại invoiceId, Merchant, tiền và Unpaid từ chain; Dashboard tạo link **hoặc** QR mở đúng Checkout (BPG-15 AC02–03). Cách lấy ID/read interface TBD Q-02/07.
    4. Cung cấp dữ liệu Digital Invoice và invoiceId/Merchant cho EPIC-04 upload/map CID (EPIC-03 output B; BPG-19). **TBD Q-08:** thứ tự upload trước/sau giao dịch và xử lý mapping dở dang; không có căn cứ bắt contract chờ IPFS. Merchant Profile do EPIC-04 quản lý, EPIC-03 tích hợp upload/truy xuất theo interface.
    
    ## 3. Customer — Connect Wallet, Approve, Payment
    
    1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
    2. Kết nối MetaMask trên mạng phù hợp; đọc balance, allowance và NFT hợp lệ; lấy giá gốc, discount, số phải trả do contract xác định cho Customer (EPIC-02 BR02/04; BPG-16). NFT có trước payment giảm 10% một lần, Round Half Up 2 chữ số; UI không quyết định tiền thực thu.
    3. Nếu allowance thiếu, Customer ký approve MyUSD cho đúng PaymentGateway; theo dõi kết quả rồi đọc lại allowance. Nếu đủ thì không cần approve. Giá trị approve cụ thể TBD; contract không thu phần allowance dư (BPG-12).
    4. Customer ký payInvoice. Gateway kiểm tra invoice Unpaid và balance/allowance đủ, thu đúng thực trả, áp dụng ưu đãi và mint theo EPIC-01/02: một NFT mỗi invoice thành công có số thực trả >100 MYUSD; bằng/dưới ngưỡng không mint (BPG-3/12–14).
    5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
    6. Chỉ sau xác minh mới chuyển payment cho Receipt module; không chờ IPFS để xác nhận payment. Việc đọc trực tiếp/API phối hợp **Proposed**, xem Q-05.
    
    ```mermaid
    sequenceDiagram
      actor C as Customer
      participant UI as Checkout - EPIC-03
      participant W as MetaMask
      participant P as Sepolia PaymentGateway
      participant T as MyUSD / NFT - EPIC-02
      participant V as Web3.py API / Listener
      participant D as Receipt / Documents - EPIC-04
      participant I as IPFS
      C->>UI: Mo link / QR invoice
      UI->>P: Doc invoice truc tiep qua RPC
      P-->>UI: Invoice / trang thai
      C->>W: Ket noi vi
      UI->>P: Doc gia theo Customer
      UI->>T: Doc balance / allowance / NFT
      P-->>UI: Gia goc / discount / so phai tra
      alt Allowance chua du
        UI->>W: Yeu cau ky approve PaymentGateway
        W->>T: Gui approve
        T-->>UI: Ket qua qua receipt / doc lai allowance
      end
      UI->>W: Yeu cau ky payInvoice
      alt Tu choi ky
        W-->>UI: Tu choi - khong xac nhan Paid
      else Gui giao dich
        W->>P: payInvoice qua RPC
        W-->>UI: Tx hash / Pending
        alt Revert
          P-->>V: Receipt that bai
          V-->>UI: Loi - khong xac nhan Paid
        else Thanh cong
          P->>T: Thu dung MyUSD / NFT theo quy tac
          P-->>V: Receipt / InvoicePaid qua RPC
          V->>V: Xac minh contract / invoiceId / thanh cong
          V->>P: Doc du lieu on-chain can bo sung
          V-->>UI: Payment da xac minh / trang thai chain
          V->>D: Payment da xac minh - giao thuc TBD
          D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
          D->>I: Upload PDF da ma hoa
          alt Upload thanh cong
            I-->>D: Receipt CID
            D-->>UI: Co Receipt / tham chieu theo quyen
          else IPFS loi
            I-->>D: Loi upload
            D-->>UI: Chua co Receipt / loi tai lieu
            Note over UI,D: Ket qua payment khong bi dao nguoc
          end
        end
      end
    ```
    
    Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).
    
    ## 4. Merchant — Withdraw
    
    Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.
    
    ```mermaid
    sequenceDiagram
      actor M as Merchant
      participant UI as Dashboard - EPIC-03
      participant W as MetaMask
      participant P as PaymentGateway - EPIC-01
      participant D as Documents - EPIC-04
      M->>UI: Nhap Order ID / items / quantity / price
      UI->>UI: Tinh tong va kiem tra khop invoice
      UI->>W: Ky createInvoice theo ABI TBD
      W->>P: Gui createInvoice qua RPC
      UI->>P: Xac minh giao dich / doc lai invoice
      P-->>UI: invoiceId / Merchant / tien / Unpaid
      UI-->>M: Link hoac QR dung Checkout
      UI->>D: Digital Invoice / invoiceId / Merchant
      Note over UI,D: Thu tu upload va mapping can chot Q-08
      Note over M,P: Customer thanh toan thanh cong theo luong tren
      M->>UI: Yeu cau rut
      UI->>P: Doc trang thai / Merchant so huu
      P-->>UI: Paid / dieu kien rut
      UI->>W: Ky withdrawFunds
      W->>P: Gui withdrawFunds qua RPC
      P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
      UI-->>M: Ket qua / hash / explorer
    ```
    
    Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).
    
    ## 5. Payment Verification, Receipt và IPFS
    
    - **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
    - **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20).
    - **TBD Q-06:** cùng một Event xử lý lại, restart hoặc upload lỗi cần thống nhất định danh và ranh giới chống trùng/khôi phục giữa hai module. Không tuyên bố exactly-once delivery hoặc chọn kho lưu khi chưa có quyết định.
    - **Confirmed — truy xuất:** UI gửi tham chiếu tài nguyên và tham gia xác minh chữ ký ví; EPIC-04 chống replay, kiểm vai trò/quan hệ, giải mã và chỉ trả tài liệu cho người có quyền. Customer lịch sử là ví thực tế thanh toán; Merchant quyền theo tài nguyên (BPG-21/22). Ma trận cụ thể và cơ chế ký/challenge TBD Q-08/09.
    
    ## 6. Transaction Status và Exception Handling
    
    | Tình huống | Hành vi có căn cứ / giới hạn |
    |---|---|
    | Chưa ký hoặc bị từ chối | Báo từ chối; hash chỉ khi có; không tự Paid (BPG-16 AC03–04, BPG-18 AC03) |
    | Sai mạng | Báo lỗi rõ, không xác nhận Paid; hướng dẫn/switch-network cụ thể TBD (BPG-16 AC04) |
    | Pending approve/create/pay/withdraw | Hiển thị giao dịch Pending tách invoice status; Pending không Paid (BPG-18 AC01) |
    | Approve thành công | Đọc lại allowance, tiếp tục pay khi đáp ứng; invoice chưa thành Paid từ approve (BPG-12/16) |
    | Thiếu MyUSD/allowance hoặc gas, revert | Không ghi nhận Paid từ giao dịch lỗi; hiển thị nguyên nhân dễ hiểu; MyUSD dùng trả invoice, ETH dùng gas (BPG-12/16/18; EPIC-01 BR04) |
    | Invoice không tồn tại/đã Paid hoặc Withdrawn | Không cho thanh toán; đọc lại trạng thái; không thanh toán lặp (BPG-16 AC02; EPIC-01 BR03) |
    | Sai ví rút hoặc chưa Paid/đã rút | Báo quyền/điều kiện không hợp lệ; contract không cho rút trái BR05 (BPG-15 AC04; BPG-4) |
    | RPC lỗi, receipt chưa đọc được | Thông báo RPC, chưa đủ căn cứ xác nhận kết quả; không suy diễn thành Paid hoặc on-chain failed (BPG-17 AC03; BPG-18 AC03) |
    | Receipt failed hoặc Event không đúng contract/invoice | Không công nhận payment đó, không kích hoạt Receipt; trạng thái invoice đọc lại chain, không dùng tx lỗi ghi đè payment hợp lệ khác (BPG-17 AC02–03) |
    | Event lặp | Không tạo hành động/Receipt trùng; cơ chế TBD Q-06 (BPG-17 AC04; BPG-20) |
    | IPFS upload/retrieve lỗi, thiếu CID/file | Báo lỗi tài liệu/có hoặc chưa có Receipt; không đảo payment, không yêu cầu thanh toán lại; phục hồi kỹ thuật TBD (BPG-20/21) |
    | Truy cập tài liệu không hợp lệ | EPIC-04 từ chối, UI báo permission denied; không trả dữ liệu/khóa riêng tư (BPG-22) |
    | Refresh | Đọc lại trạng thái on-chain và bằng chứng tx khi có; không tự gửi pay lần nữa; lookup/hash persistence TBD Q-07 (BPG-18 AC04) |
    
    Không bổ sung lifecycle tx dropped/replaced nâng cao, ngưỡng confirmations cố định hoặc Receipt status chi tiết. Chưa có error code/HTTP status được duyệt; bảng là hành vi nguồn, không phải enum wire mới.
    
    ## 7. Validation
    
    PASS về nội dung thiết kế: create/link/withdraw ↔ BPG-15 AC01–04; checkout/wallet/payment ↔ BPG-16 AC01–04; verification/idempotency ↔ BPG-17 AC01–04; trạng thái/lỗi/refresh ↔ BPG-18 AC01–04. Receipt/CID/quyền giữ owner EPIC-04 và money/NFT giữ owner EPIC-01/02, nhất quán ba file còn lại.
    
    BLOCKED về interface thực tế: Q-02–Q-09 tại [review register](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa chạy demo, kiểm thử contract/API hoặc xác nhận thứ tự nội bộ contract. Không biến sơ đồ thành bằng chứng implementation hay nghiệm thu AC.
    # [TASK] Define Tech Stack & System Architecture – Thống nhất công nghệ và kiến trúc
    
    ## Mục tiêu
    
    Thống nhất công nghệ và hợp đồng giao tiếp giữa 4 thành phần trước khi các thành viên phát triển song song. Task độc lập, phục vụ EPIC-01 đến EPIC-04.
    
    ## Công việc cần thực hiện
    
    * Chốt tech stack phù hợp đề tài: Solidity/Hardhat/OpenZeppelin; React/Vite/ethers.js; Python/FastAPI/Web3.py; IPFS/Pinata; Ethereum Sepolia (đây là stack đề xuất, cần cả nhóm thống nhất).
    * Vẽ sơ đồ kiến trúc: Merchant/Customer → Frontend/MetaMask → PaymentGateway/Token/NFT; backend Event Listener → Receipt PDF/IPFS.
    * Định nghĩa interfaces và dữ liệu chung: `invoiceId`, số tiền/decimals, ABI & contract addresses, `createInvoice()`, `payInvoice()`, `withdrawFunds()`, `InvoicePaid`, JSON hóa đơn/receipt, CID và API.
    * Đồng bộ quy tắc nghiệp vụ với 17 BR tại các Epic và 100 AC tại Story; sử dụng BR/AC hiện hành làm chuẩn, không đưa yêu cầu On Hold vào phạm vi MVP.
    * Thống nhất trách nhiệm tích hợp của từng thành viên, cách lưu tài liệu và cập nhật thay đổi.
    
    ## Acceptance / Definition of Done
    
    * **DoD01:** Có danh sách stack đã được 4 thành viên đồng ý.
    * **DoD02:** Có sơ đồ kiến trúc và luồng thanh toán tổng quan trong repository/tài liệu nhóm.
    * **DoD03:** Có bản mô tả contract interface, event, API, schema và quy tắc quan trọng đủ để các phần phát triển độc lập.
    * **DoD04:** Các thành viên đã review, thống nhất phiên bản giao diện chung và biết đầu mối hỗ trợ.
    
    **Phân biệt:** Đây là tài liệu thiết kế đầu dự án, không thay thế US-21 (báo cáo kiến trúc cuối kỳ).
    
    ## Quy ước tích hợp MVP
    
    * **Smart Contract (BPG-1):** Sepolia; Invoice ID duy nhất, Order ID duy nhất theo Merchant, số tiền > 0, Merchant cố định; Unpaid → Paid → Withdrawn. Không sửa/xóa/hủy hoặc thanh toán trùng. Chỉ Merchant sở hữu được rút toàn bộ tiền thực thu một lần, phí dịch vụ 0%, gas bằng ETH do người gửi trả.
    * **Token/NFT (BPG-6):** MyUSD ERC-20 thử nghiệm; balance và allowance phải đủ, transferFrom đúng số tiền phải trả, không thu allowance dư. Giảm 10% nếu đã sở hữu NFT trước thanh toán, không cộng dồn; Round Half Up đến 2 chữ số thập phân. Mint một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD.
    * **Frontend/Web3.py (BPG-7):** MetaMask ký giao dịch; không thu private key/seed phrase. Dashboard tạo hóa đơn có tổng mặt hàng khớp số tiền, link/QR dẫn đến Checkout. Blockchain là nguồn chính; Web3.py xác minh giao dịch thành công trước khi ứng dụng cập nhật Paid; phân biệt trạng thái giao dịch và hóa đơn.
    * **IPFS/RBAC (BPG-8):** Invoice JSON, Merchant Profile, Receipt PDF liên kết đúng CID. Backend tự động tạo một biên lai chính thức sau thanh toán thành công, có giá gốc, chiết khấu, số thực trả, transaction hash; mã hóa trước upload. Lỗi IPFS không đảo ngược thanh toán. Checkout được đọc dữ liệu công khai cần thiết; tài liệu riêng tư yêu cầu xác minh chữ ký ví và quyền theo tài nguyên.
    * **Giao tiếp giữa các module cần thống nhất:** ABI, contract addresses, hàm createInvoice/payInvoice/withdrawFunds, dữ liệu đọc hóa đơn và số phải trả, event InvoicePaid, schema Invoice/Receipt/Profile, CID mapping, API xác thực và truy xuất tài liệu. Thiết kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
    * **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
    * **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.
    
    Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
    # EPIC-01 | Smart Contract & Payment Core
    
    ## Mục tiêu
    
    Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.
    
    ## Mô tả
    
    Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.
    
    ## Phạm vi (4 User Stories)
    
    * US-01: Create Invoice – Tạo hóa đơn.
    * US-02: Pay Invoice – Thanh toán hóa đơn.
    * US-03: Withdraw Funds – Rút tiền.
    * US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.
    
    ## Hoàn thành khi
    
    Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
    * **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
    * **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
    * **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
    * **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
    * **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
    * **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
    * **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
    * **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
    * **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
    * **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
    * BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
    * BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
    * BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
    * Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.
    
    # EPIC-02 | ERC-20 Token & Loyalty NFT
    
    ## Mục tiêu
    
    Tạo token thanh toán MyUSD và NFT khách hàng thân thiết, tích hợp thanh toán và chiết khấu ngay trong Smart Contract.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-05: Create MyUSD ERC-20 Token
    * US-06: ERC-20 Approve & TransferFrom Payment
    * US-07: Mint Loyalty NFT
    * US-08: Apply Loyalty NFT Discount
    
    ## Hoàn thành khi
    
    Deploy token và NFT contract trên Sepolia; demo approve/transferFrom, mint một NFT cho mỗi hóa đơn có số tiền thực trả trên 100 MYUSD và chiết khấu cố định 10% cho ví đã sở hữu NFT hợp lệ; có giao dịch minh chứng.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 4 (10 điểm); kết nối với nghiệp vụ thanh toán ở Tiêu chí 1.
    
    ## Business Rules
    
    * **BR01:** Sử dụng MyUSD ERC-20 thử nghiệm, không đại diện cho tiền thật.
    * **BR02:** Customer sở hữu Loyalty NFT hợp lệ trước khi thanh toán được giảm 10%. Không cộng dồn chiết khấu khi sở hữu nhiều NFT.
    * **BR03:** Tự động Mint một NFT cho mỗi hóa đơn thanh toán thành công có số tiền thực trả lớn hơn 100 MYUSD.
    * **BR04:** Smart Contract quyết định số tiền thực trả. Áp dụng Round Half Up đến hai chữ số thập phân.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-05 / BPG-11 – Create MyUSD:** Source code MyUSD ERC-20, ABI, Contract Address trên Sepolia; thông số token (tên, ký hiệu, decimals, nguồn cung đã thống nhất); ví thử nghiệm được cấp token; minh chứng balanceOf/transfer/approve/transferFrom. MyUSD là token thử nghiệm, không bảo đảm bằng tiền thật.
    * **US-06 / BPG-12 – Approve & TransferFrom:** Interface ERC-20 cho PaymentGateway; balance, allowance, số tiền cần thanh toán, kết quả chuyển token và số dư/allowance trước–sau. Minh chứng chỉ thu đúng số tiền phải trả; thiếu balance/allowance hoặc thanh toán lặp không được ghi nhận Paid.
    * **US-07 / BPG-13 – Mint Loyalty NFT:** Source code Loyalty NFT ERC-721, ABI, Contract Address trên Sepolia; dữ liệu tokenId và owner address truy vấn được. Minh chứng mint đúng một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD; không mint tại ngưỡng bằng/dưới 100 hoặc giao dịch thất bại.
    * **US-08 / BPG-14 – NFT Discount:** Interface kiểm tra NFT hợp lệ và logic tính giá gốc, chiết khấu, số tiền phải trả; giảm cố định 10% một lần cho ví đã có NFT trước thanh toán, Round Half Up đến hai chữ số thập phân, không cộng dồn. Minh chứng có/không có NFT và Checkout khớp kết quả Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** MyUSD và Loyalty NFT ABI/Contract Address; interface balanceOf, allowance, transferFrom, kiểm tra quyền sở hữu NFT và mint; quy ước decimals, tính chiết khấu, số tiền thực trả và điều kiện thưởng. Logic tích hợp trong PaymentGateway do EPIC-01/02 phối hợp, không tính giảm giá hai lần.
    * **Cho EPIC-03 (BPG-7):** Token/NFT ABI và địa chỉ contract; interface đọc balance, allowance, sở hữu NFT; quy ước approve cho PaymentGateway, cách hiển thị số tiền phải trả do Smart Contract xác định và thông tin NFT nhận được.
    * **Cho EPIC-04 (BPG-8), qua dữ liệu thanh toán đã xác minh của EPIC-01/03:** Giá trị chiết khấu và số tiền thực trả dùng trên Receipt; không lấy số tiền từ dữ liệu hiển thị chưa xác nhận.
    * **Cho EPIC-05/06:** Địa chỉ contract, ví/token thử nghiệm, kết quả test ERC-20, NFT và discount, Transaction Hash minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface ERC-20/NFT, thông số token và quy ước tính tiền theo BPG-31; cung cấp ABI, địa chỉ Sepolia và dữ liệu ví thử nghiệm sau deploy. Không gửi Private Key/Seed Phrase. Tên hàm mint và interface chi tiết thống nhất với EPIC-01; không bổ sung chức năng Faucet, Burn hoặc ưu đãi ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-11: Faucet, burn token, quản lý nguồn cung nâng cao.
    * BPG-13: Soulbound NFT (cấm chuyển nhượng), khôi phục NFT khi mất ví, NFT marketplace.
    * BPG-14: Nhiều chương trình ưu đãi hoặc tỷ lệ chiết khấu tùy chỉnh.
    
    ✓ • 299ms

## Activity

    $ Get-Content -LiteralPath frontend/package.json,frontend/eslint.config.js,backend/requirements.txt,backend/app/main.py,contracts/package.json,contracts/hardhat.config.ts,frontend/.env.example,backend/.env.example,contracts/AGENTS.md -Encoding UTF8
    {
      "name": "frontend",
      "private": true,
      "version": "0.0.0",
      "type": "module",
      "scripts": {
        "dev": "vite",
        "build": "vite build",
        "lint": "eslint .",
        "preview": "vite preview"
      },
      "dependencies": {
        "react": "^19.3.1",
        "react-dom": "^19.3.1"
      },
      "devDependencies": {
        "@eslint/js": "^10.0.1",
        "@types/react": "^19.3.0",
        "@types/react-dom": "^19.3.0",
        "@vitejs/plugin-react": "^6.3.0",
        "eslint": "^10.15.0",
        "eslint-plugin-react-hooks": "^7.1.1",
        "eslint-plugin-react-refresh": "^0.5.8",
        "globals": "^17.14.0",
        "vite": "^8.4.0"
      }
    }
    import js from '@eslint/js'
    import globals from 'globals'
    import reactHooks from 'eslint-plugin-react-hooks'
    import reactRefresh from 'eslint-plugin-react-refresh'
    import { defineConfig, globalIgnores } from 'eslint/config'
    
    export default defineConfig([
      globalIgnores(['dist']),
      {
        files: ['**/*.{js,jsx}'],
        extends: [
          js.configs.recommended,
          reactHooks.configs.flat.recommended,
          reactRefresh.configs.vite,
        ],
        languageOptions: {
          globals: globals.browser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
      },
    ])
    fastapi[standard]
    web3
    python-dotenv
    httpx
    reportlab
    cryptography
    pytest
    
    from fastapi import FastAPI
    
    app = FastAPI(title="Blockchain Payment Gateway API")
    
    @app.get("/health")
    def health():
        return {"status": "ok"}
    {
      "name": "contracts",
      "version": "1.0.0",
      "type": "module",
      "devDependencies": {
        "@nomicfoundation/hardhat-ethers": "^4.2.2",
        "@nomicfoundation/hardhat-ignition": "^3.1.10",
        "@nomicfoundation/hardhat-toolbox-mocha-ethers": "^4.0.0",
        "@types/chai": "^5.2.3",
        "@types/chai-as-promised": "^8.0.2",
        "@types/mocha": "^10.0.10",
        "@types/node": "^22.20.7",
        "chai": "^6.3.0",
        "ethers": "^6.17.0",
        "forge-std": "github:foundry-rs/forge-std#v1.17.0",
        "hardhat": "^3.22.0",
        "mocha": "^12.0.3",
        "typescript": "~6.0.3"
      }
    }
    import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
    import { configVariable, defineConfig } from "hardhat/config";
    
    export default defineConfig({
      plugins: [hardhatToolboxMochaEthersPlugin],
      solidity: {
        profiles: {
          default: {
            version: "0.8.34",
          },
          production: {
            version: "0.8.34",
            settings: {
              optimizer: {
                enabled: true,
                runs: 200,
              },
            },
          },
        },
      },
      networks: {
        hardhatMainnet: {
          type: "edr-simulated",
          chainType: "l1",
        },
        hardhatOp: {
          type: "edr-simulated",
          chainType: "op",
        },
        sepolia: {
          type: "http",
          chainType: "l1",
          url: configVariable("SEPOLIA_RPC_URL"),
          accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
        },
      },
    });
    VITE_CHAIN_ID=11155111
    VITE_API_BASE_URL=http://localhost:8000
    VITE_PAYMENT_GATEWAY_ADDRESS=
    VITE_MYUSD_ADDRESS=
    VITE_LOYALTY_NFT_ADDRESS=
    SEPOLIA_RPC_URL=
    PAYMENT_GATEWAY_ADDRESS=
    MYUSD_ADDRESS=
    LOYALTY_NFT_ADDRESS=
    PINATA_JWT=
    PINATA_GATEWAY=
    # Hardhat + ethers project
    
    ## Project layout
    
    ```
    contracts/        Solidity source files (*.sol) and unit tests (*.t.sol)
    test/             TypeScript integration tests and Solidity unit tests (*.sol)
    ignition/         Hardhat Ignition deployment modules
    scripts/          Standalone scripts run with `hardhat run`
    hardhat.config.ts
    ```
    
    ## Working in this project
    
    When writing or modifying tests, configuring `hardhat.config.ts`, or interacting with the network from TypeScript, invoke the **`hardhat`** skill. It covers Solidity and TypeScript testing, how to choose between them, `forge-std` cheatcodes, the `network.create()` API, `networkHelpers`, and the compile-then-typecheck workflow. The skill itself points to the matching `hardhat-toolbox-*` skill for toolbox-specific guidance (signers, contract interaction, assertions).
    
    ## Docs
    
    - Hardhat 3 — https://hardhat.org/llms.txt
    - ethers.js — https://docs.ethers.org/v6/
    ✓ • 236ms

## Assistant

Repository hiện vẫn là scaffold React/Vite, FastAPI với `/health`, và Hardhat với contract mẫu Counter. Tôi sẽ ghi rõ sự khác biệt giữa công nghệ đã có trong repository và quyết định tích hợp còn Proposed/TBD; phạm vi EPIC-03 bao gồm Payment API/listener trong backend, nhưng không bao gồm Receipt/IPFS/RBAC của EPIC-04.

## Activity

    $ Get-Content -LiteralPath docs/local/architecture/payment-workflow.md -Encoding UTF8
    # Phase 3 — Payment Workflow
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
    | Nguồn / upstream | [11 nguồn Phase 1–2](../business-rules.md#1-căn-cứ-và-cách-đọc), không ghi version |
    | Change log | 0.1: luồng Merchant/Customer, verification, Receipt và ngoại lệ |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). Luồng dưới đây mô tả hành vi **Confirmed**; thứ tự gọi/interface chưa có trong nguồn được ghi Proposed/TBD, không phải kế hoạch triển khai. ABI/API/data dictionary dùng chung tại [integration-contracts](integration-contracts.md).
    
    ## 1. Điều kiện và trạng thái
    
    Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).
    
    Approve, createInvoice, payInvoice và withdrawFunds là các giao dịch có kết quả riêng. Approve thành công không Paid; ký ví chứng minh sở hữu tài liệu cũng không Paid. Invoice status, transaction status và tình trạng có/không Receipt được hiển thị tách biệt (BPG-17/18; EPIC-04 BR02).
    
    ## 2. Merchant — Create Invoice
    
    1. Merchant kết nối MetaMask; nhập Order ID, mặt hàng, số lượng và đơn giá. Tổng mặt hàng khớp tiền invoice, tiền >0, Order ID duy nhất trong Merchant (BPG-15 AC01; EPIC-01 BR02). Quy tắc định dạng/độ chính xác đầu vào chưa chốt, không áp giới hạn On Hold.
    2. Merchant ký createInvoice theo ABI do EPIC-01 bàn giao. UI theo dõi Pending/hash khi có; từ chối/revert/RPC xử lý tại §6.
    3. Khi giao dịch thành công, đọc lại invoiceId, Merchant, tiền và Unpaid từ chain; Dashboard tạo link **hoặc** QR mở đúng Checkout (BPG-15 AC02–03). Cách lấy ID/read interface TBD Q-02/07.
    4. Cung cấp dữ liệu Digital Invoice và invoiceId/Merchant cho EPIC-04 upload/map CID (EPIC-03 output B; BPG-19). **TBD Q-08:** thứ tự upload trước/sau giao dịch và xử lý mapping dở dang; không có căn cứ bắt contract chờ IPFS. Merchant Profile do EPIC-04 quản lý, EPIC-03 tích hợp upload/truy xuất theo interface.
    
    ## 3. Customer — Connect Wallet, Approve, Payment
    
    1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
    2. Kết nối MetaMask trên mạng phù hợp; đọc balance, allowance và NFT hợp lệ; lấy giá gốc, discount, số phải trả do contract xác định cho Customer (EPIC-02 BR02/04; BPG-16). NFT có trước payment giảm 10% một lần, Round Half Up 2 chữ số; UI không quyết định tiền thực thu.
    3. Nếu allowance thiếu, Customer ký approve MyUSD cho đúng PaymentGateway; theo dõi kết quả rồi đọc lại allowance. Nếu đủ thì không cần approve. Giá trị approve cụ thể TBD; contract không thu phần allowance dư (BPG-12).
    4. Customer ký payInvoice. Gateway kiểm tra invoice Unpaid và balance/allowance đủ, thu đúng thực trả, áp dụng ưu đãi và mint theo EPIC-01/02: một NFT mỗi invoice thành công có số thực trả >100 MYUSD; bằng/dưới ngưỡng không mint (BPG-3/12–14).
    5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
    6. Chỉ sau xác minh mới chuyển payment cho Receipt module; không chờ IPFS để xác nhận payment. Việc đọc trực tiếp/API phối hợp **Proposed**, xem Q-05.
    
    ```mermaid
    sequenceDiagram
      actor C as Customer
      participant UI as Checkout - EPIC-03
      participant W as MetaMask
      participant P as Sepolia PaymentGateway
      participant T as MyUSD / NFT - EPIC-02
      participant V as Web3.py API / Listener
      participant D as Receipt / Documents - EPIC-04
      participant I as IPFS
      C->>UI: Mo link / QR invoice
      UI->>P: Doc invoice truc tiep qua RPC
      P-->>UI: Invoice / trang thai
      C->>W: Ket noi vi
      UI->>P: Doc gia theo Customer
      UI->>T: Doc balance / allowance / NFT
      P-->>UI: Gia goc / discount / so phai tra
      alt Allowance chua du
        UI->>W: Yeu cau ky approve PaymentGateway
        W->>T: Gui approve
        T-->>UI: Ket qua qua receipt / doc lai allowance
      end
      UI->>W: Yeu cau ky payInvoice
      alt Tu choi ky
        W-->>UI: Tu choi - khong xac nhan Paid
      else Gui giao dich
        W->>P: payInvoice qua RPC
        W-->>UI: Tx hash / Pending
        alt Revert
          P-->>V: Receipt that bai
          V-->>UI: Loi - khong xac nhan Paid
        else Thanh cong
          P->>T: Thu dung MyUSD / NFT theo quy tac
          P-->>V: Receipt / InvoicePaid qua RPC
          V->>V: Xac minh contract / invoiceId / thanh cong
          V->>P: Doc du lieu on-chain can bo sung
          V-->>UI: Payment da xac minh / trang thai chain
          V->>D: Payment da xac minh - giao thuc TBD
          D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
          D->>I: Upload PDF da ma hoa
          alt Upload thanh cong
            I-->>D: Receipt CID
            D-->>UI: Co Receipt / tham chieu theo quyen
          else IPFS loi
            I-->>D: Loi upload
            D-->>UI: Chua co Receipt / loi tai lieu
            Note over UI,D: Ket qua payment khong bi dao nguoc
          end
        end
      end
    ```
    
    Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).
    
    ## 4. Merchant — Withdraw
    
    Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.
    
    ```mermaid
    sequenceDiagram
      actor M as Merchant
      participant UI as Dashboard - EPIC-03
      participant W as MetaMask
      participant P as PaymentGateway - EPIC-01
      participant D as Documents - EPIC-04
      M->>UI: Nhap Order ID / items / quantity / price
      UI->>UI: Tinh tong va kiem tra khop invoice
      UI->>W: Ky createInvoice theo ABI TBD
      W->>P: Gui createInvoice qua RPC
      UI->>P: Xac minh giao dich / doc lai invoice
      P-->>UI: invoiceId / Merchant / tien / Unpaid
      UI-->>M: Link hoac QR dung Checkout
      UI->>D: Digital Invoice / invoiceId / Merchant
      Note over UI,D: Thu tu upload va mapping can chot Q-08
      Note over M,P: Customer thanh toan thanh cong theo luong tren
      M->>UI: Yeu cau rut
      UI->>P: Doc trang thai / Merchant so huu
      P-->>UI: Paid / dieu kien rut
      UI->>W: Ky withdrawFunds
      W->>P: Gui withdrawFunds qua RPC
      P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
      UI-->>M: Ket qua / hash / explorer
    ```
    
    Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).
    
    ## 5. Payment Verification, Receipt và IPFS
    
    - **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
    - **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20).
    - **TBD Q-06:** cùng một Event xử lý lại, restart hoặc upload lỗi cần thống nhất định danh và ranh giới chống trùng/khôi phục giữa hai module. Không tuyên bố exactly-once delivery hoặc chọn kho lưu khi chưa có quyết định.
    - **Confirmed — truy xuất:** UI gửi tham chiếu tài nguyên và tham gia xác minh chữ ký ví; EPIC-04 chống replay, kiểm vai trò/quan hệ, giải mã và chỉ trả tài liệu cho người có quyền. Customer lịch sử là ví thực tế thanh toán; Merchant quyền theo tài nguyên (BPG-21/22). Ma trận cụ thể và cơ chế ký/challenge TBD Q-08/09.
    
    ## 6. Transaction Status và Exception Handling
    
    | Tình huống | Hành vi có căn cứ / giới hạn |
    |---|---|
    | Chưa ký hoặc bị từ chối | Báo từ chối; hash chỉ khi có; không tự Paid (BPG-16 AC03–04, BPG-18 AC03) |
    | Sai mạng | Báo lỗi rõ, không xác nhận Paid; hướng dẫn/switch-network cụ thể TBD (BPG-16 AC04) |
    | Pending approve/create/pay/withdraw | Hiển thị giao dịch Pending tách invoice status; Pending không Paid (BPG-18 AC01) |
    | Approve thành công | Đọc lại allowance, tiếp tục pay khi đáp ứng; invoice chưa thành Paid từ approve (BPG-12/16) |
    | Thiếu MyUSD/allowance hoặc gas, revert | Không ghi nhận Paid từ giao dịch lỗi; hiển thị nguyên nhân dễ hiểu; MyUSD dùng trả invoice, ETH dùng gas (BPG-12/16/18; EPIC-01 BR04) |
    | Invoice không tồn tại/đã Paid hoặc Withdrawn | Không cho thanh toán; đọc lại trạng thái; không thanh toán lặp (BPG-16 AC02; EPIC-01 BR03) |
    | Sai ví rút hoặc chưa Paid/đã rút | Báo quyền/điều kiện không hợp lệ; contract không cho rút trái BR05 (BPG-15 AC04; BPG-4) |
    | RPC lỗi, receipt chưa đọc được | Thông báo RPC, chưa đủ căn cứ xác nhận kết quả; không suy diễn thành Paid hoặc on-chain failed (BPG-17 AC03; BPG-18 AC03) |
    | Receipt failed hoặc Event không đúng contract/invoice | Không công nhận payment đó, không kích hoạt Receipt; trạng thái invoice đọc lại chain, không dùng tx lỗi ghi đè payment hợp lệ khác (BPG-17 AC02–03) |
    | Event lặp | Không tạo hành động/Receipt trùng; cơ chế TBD Q-06 (BPG-17 AC04; BPG-20) |
    | IPFS upload/retrieve lỗi, thiếu CID/file | Báo lỗi tài liệu/có hoặc chưa có Receipt; không đảo payment, không yêu cầu thanh toán lại; phục hồi kỹ thuật TBD (BPG-20/21) |
    | Truy cập tài liệu không hợp lệ | EPIC-04 từ chối, UI báo permission denied; không trả dữ liệu/khóa riêng tư (BPG-22) |
    | Refresh | Đọc lại trạng thái on-chain và bằng chứng tx khi có; không tự gửi pay lần nữa; lookup/hash persistence TBD Q-07 (BPG-18 AC04) |
    
    Không bổ sung lifecycle tx dropped/replaced nâng cao, ngưỡng confirmations cố định hoặc Receipt status chi tiết. Chưa có error code/HTTP status được duyệt; bảng là hành vi nguồn, không phải enum wire mới.
    
    ## 7. Validation
    
    PASS về nội dung thiết kế: create/link/withdraw ↔ BPG-15 AC01–04; checkout/wallet/payment ↔ BPG-16 AC01–04; verification/idempotency ↔ BPG-17 AC01–04; trạng thái/lỗi/refresh ↔ BPG-18 AC01–04. Receipt/CID/quyền giữ owner EPIC-04 và money/NFT giữ owner EPIC-01/02, nhất quán ba file còn lại.
    
    BLOCKED về interface thực tế: Q-02–Q-09 tại [review register](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa chạy demo, kiểm thử contract/API hoặc xác nhận thứ tự nội bộ contract. Không biến sơ đồ thành bằng chứng implementation hay nghiệm thu AC.
    ✓ • 252ms

## Activity

    $ @'
        # Repository Guidelines
        
        ## Vai trò và phạm vi EPIC-03
        
        Làm việc trong vai trò Software Architect, Blockchain Developer và System Analyst cho EPIC-03/BPG-7:
        
        - **BPG-15:** Merchant Dashboard, createInvoice, link hoặc QR, withdraw.
        - **BPG-16:** Checkout, MetaMask, approve khi cần và payInvoice.
        - **BPG-17:** Web3.py Payment API, InvoicePaid listener, xác minh và chống trùng.
        - **BPG-18:** trạng thái, hash/explorer, lỗi và đồng bộ sau refresh.
        
        Chỉ sửa phần phục vụ task được giao. Không sửa thành phần Epic khác khi chưa được cho phép: PaymentGateway thuộc EPIC-01; Token/NFT thuộc EPIC-02; Receipt/IPFS/mã hóa/RBAC thuộc EPIC-04. `backend/` dùng chung không đồng nghĩa toàn bộ backend thuộc EPIC-03. Khi gặp dependency ngoài phạm vi, nêu đầu mối và điểm cần xác nhận.
        
        ## Tài liệu phải đọc trước task
        
        Đọc [EPIC-03](docs/local/requirements/EPIC-03.md) và AC01–AC04 của cả bốn Story: [BPG-15](docs/local/requirements/US09-BPG-15.md), [BPG-16](docs/local/requirements/US10-BPG-16.md), [BPG-17](docs/local/requirements/US11-BPG-17.md), [BPG-18](docs/local/requirements/US12-BPG-18.md).
        
        Đọc [Business Rules](docs/local/business-rules.md), [Architecture](docs/local/architecture/system-architecture.md), [Integration Contracts](docs/local/architecture/integration-contracts.md), [Payment Workflow](docs/local/architecture/payment-workflow.md) và [BPG-31](docs/local/dependencies/BPG-31.md). Đối chiếu dependencies [EPIC-01](docs/local/dependencies/EPIC-01.md), [EPIC-02](docs/local/dependencies/EPIC-02.md), [EPIC-04](docs/local/dependencies/EPIC-04.md), [EPIC-05](docs/local/dependencies/EPIC-05.md), [EPIC-06](docs/local/dependencies/EPIC-06.md).
        
        BR/AC hiện hành là căn cứ; Phase 3 đang Draft, không thay thế nguồn. Không tự thêm yêu cầu, sửa nguồn Phase 1–2 hoặc triển khai **On Hold**. Ghi xung đột và xin làm rõ thay vì tự chọn yêu cầu.
        
        ## Cấu trúc, stack và tích hợp
        
        - `frontend/src/`: scaffold React/Vite; assets tại `src/assets/`, static tại `public/`.
        - `backend/app/main.py`: scaffold FastAPI hiện chỉ có `/health`; dependencies gồm Web3.py/pytest.
        - `contracts/`: scaffold Hardhat/Solidity/TypeScript, test Counter tại `test/` và `contracts/*.t.sol`; xem `contracts/AGENTS.md` nếu được phép sửa.
        
        Có scaffold không chứng minh stack đã được nhóm duyệt hay nghiệp vụ đã chạy. Sepolia/MetaMask/Web3.py có căn cứ yêu cầu; stack đề xuất và phần chưa chốt theo BPG-31 phải giữ **Proposed/TBD**. Không tự đặt ABI, địa chỉ, endpoint, schema, decimals hoặc cơ chế lưu trữ. Tra Q-01–Q-10 trong Integration Contracts; mock phải được ghi rõ, không dùng làm bằng chứng tích hợp thực.
        
        ## BR/AC bắt buộc
        
        Tuân thủ đầy đủ nguồn, đặc biệt:
        
        - Tổng mặt hàng khớp invoice; link/QR đúng invoice; chỉ Merchant sở hữu rút theo điều kiện contract (BPG-15).
        - Checkout đọc trực tiếp blockchain; chỉ invoice tồn tại/Unpaid được trả; approve đúng Gateway, tiền và discount theo contract (BPG-16; EPIC-02 BR01–04).
        - Chỉ công nhận Paid sau xác minh thành công, đúng contract/invoiceId; Event lặp không tạo hành động/Receipt trùng (BPG-17).
        - Tách Unpaid/Paid/Withdrawn khỏi trạng thái tx; báo lỗi rõ, có hash/explorer khi có và refresh không trả lặp (BPG-18).
        - Receipt chỉ nhận payment đã xác minh; IPFS lỗi không đảo payment hoặc chặn withdraw (EPIC-04 BR01–04).
        
        ## Coding, bảo mật và kiểm thử
        
        Theo style lân cận: JavaScript hai spaces, single quotes, không semicolon; Python bốn spaces. Dùng PascalCase cho component, camelCase cho JS, snake_case cho Python. Frontend dùng ESLint; chưa có formatter chung.
        
        Không thu/log/commit private key, seed, token dịch vụ hoặc khóa giải mã. Dùng `.env.example`; `VITE_*` là công khai. Tích hợp xác thực ví/quyền tài liệu theo EPIC-04, không coi CID là quyền truy cập.
        
        Chạy trong module tương ứng: frontend `npm run dev`, `npm run lint`, `npm run build`; backend `python -m uvicorn app.main:app --reload`, `python -m pytest`. Frontend chưa có test script; backend chưa có suite; không tự đặt coverage bắt buộc. Khi thay đổi hành vi, kiểm thử AC liên quan, gồm lỗi ví/mạng/RPC/revert, Event lặp và refresh. Phân biệt kết quả mock với minh chứng Sepolia; báo checks đã chạy và giới hạn. PR tham chiếu Jira, mô tả thay đổi, checks và TBD còn lại.
        '@ | Set-Content -LiteralPath AGENTS.md -Encoding UTF8
    ✓ • 290ms

## Activity

    $ $content = Get-Content -LiteralPath AGENTS.md -Raw -Encoding UTF8
        foreach ($m in [regex]::Matches($content,'\]\(([^)]+)\)')) { if (-not (Test-Path -LiteralPath $m.Groups[1].Value)) { throw "Broken link: $($m.Groups[1].Value)" } }
        Write-Output 'PASS: all documentation links resolve'
        git status --short
    PASS: all documentation links resolve
    ?? AGENTS.md
    ?? docs/
    ✓ • 297ms

## Assistant

Đã cập nhật [AGENTS.md](AGENTS.md) với phạm vi BPG-15–18, tài liệu bắt buộc đọc, BR/AC, kiến trúc và contracts, cùng quy tắc coding, bảo mật, kiểm thử.

Hướng dẫn nêu rõ ranh giới Epic, không tự triển khai On Hold và giữ Proposed/TBD cho thông tin chưa thống nhất.

Đã kiểm tra các liên kết và xác nhận chỉ `AGENTS.md` thay đổi; không chỉnh source code hay tài liệu khác.

## Activity

    $ Get-ChildItem -File -Recurse -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.FullName -ne (Join-Path (Get-Location) 'AGENTS.md') } | Get-FileHash -Algorithm SHA256 | Select-Object Path,Hash | ConvertTo-Json -Compress
    [{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\.gitignore","Hash":"46D4560B15C60A38A1EA0AAE6EAB34CB8BDD0D31E190DEF1A30B6FD3F98D03D2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\README.md","Hash":"F6B0F49A3B96F4FD625452FFAA17FFD04D12FD36C797F8BB54BB63C7E601E061"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.env.example","Hash":"763CC5A2D0E88FE136E5D1864EBC15E42499C2C34158C99E507C80CD9986ABE0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\requirements.txt","Hash":"77D7D081F98FAC599540194CAF4570D85B33FACC3A477D6F01CDD14D955BA399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\pyvenv.cfg","Hash":"FFC827B3BAE557BB43EB008B55F8BB589EB7549217111C092A15729A813FF1A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\ckzg.cp312-win_amd64.pyd","Hash":"D470EC52E0A3797D232447F5137E695A037E737DF8A52B476621E97575E4E7B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\py.py","Hash":"B71675B5D9845BA0814E9E88767F88DAC3B3CC0D3128DA028BD45EDBB523E871"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pythoncom.py","Hash":"0F83837C03F3E0EF8A0B9533CA0491A50512239B9286E6E495223FE52BF5157B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\PyWin32.chm","Hash":"5FC300B0A685849440CCA067D1047E1845D1A128609DD13A35083A2EA8734D52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.pth","Hash":"E7CD73DF98B91C407DFD96D1F4DD18B7F9A60F29902B92CF5ECE79B6EB637B81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.version.txt","Hash":"A8E207989F99B64C66143363E2D44EF47F878661736351DEF81F4D5D8178B0AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\typing_extensions.py","Hash":"4040CA1A1ECBEE00D1385C12A93084D1C5BD46F0B774F07E5AE7E91C4F55E696"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\_cffi_backend.cp312-win_amd64.pyd","Hash":"9AF5E4F68A41F26B726F2E9424F9D58A4F5666189F6A48BE95F406B257102AEC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\adodbapi.py","Hash":"4F5717C2B086ECDB1B047E17CAA4644BB3D02827CD2DA0E602D9D1E38543081D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\ado_consts.py","Hash":"B17F32031D4228F7876E5D4F9E42BB6B63C14F0C2CFFE0E127F2A1D5AE7CD233"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\apibase.py","Hash":"76A7978497AF857658CDEF11B369D587431244C8EBF255318A30AEFF10875F9E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\is64bit.py","Hash":"28B4C15F34074AC0EC7D2B50BC22FE5F1813830951C49CBB47A9FE7459AABC5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\license.txt","Hash":"5EA2F23C7F00C3006BACF267183E816D8D4B6DC95EA57A4DDB0FF81DE6D8719E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\process_connect_string.py","Hash":"96D129297D86875221C7760ABEC5565423C993A7CE3D472DCD950A0B4AB63058"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\readme.txt","Hash":"59BBC9BE054C0387E5FD90F39FF3EED05D634C0076FBCE36585049758C7D15B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\schema_table.py","Hash":"C3D5AF8608DEBD02B3FAD0A380A688A071AFA04C3E545E6333D99EBAB63B2C8D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\setup.py","Hash":"2B8D5503FD492A5494649525FD02AB1E152F6C5D09479B6555E820EFFFE2D625"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__init__.py","Hash":"E296417B2FD89CFE289F4A96FEE61D2BC18A3DD0CC121B8468CDD4226115BD66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_print.py","Hash":"0E603B186EDB01E32E51186BC7066E494E72B03D142F8A6DFAB08B80E1345146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_table_names.py","Hash":"2DB27C7AF547388BB8C34B6ADBDB4A2607D8D38D52004A18EB758A86B7DE7875"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_read.py","Hash":"5A6F50E3303D1EEBDF5177D8C066F4D39D304BD11E2A189205A545F0005D513E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_write.py","Hash":"89DFF1B87D985AFC36736DADAC22408CFB39812CA67AAE055A8BD2CE3A4B92B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_print.cpython-312.pyc","Hash":"71C6075A59EB0AE51A0F6F914B805463FB14E489A618090EB2C503EFCEFEC8A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_table_names.cpython-312.pyc","Hash":"2EFACA465571067677ACE6625B21CCEDF5DE818F6B018C510F71E8367A648534"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_read.cpython-312.pyc","Hash":"4285170DA5AAFB741C495D783FF6778287F5B03DDFC2C972027A6F324F2B32C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_write.cpython-312.pyc","Hash":"12E44B3DA4A9EA02A035FED8D4DBC511D56037BE3A84077BE0EDBDB1169C5B1D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitest.py","Hash":"678E2F35232EC761DD782CE9484FF6BFE82B499D48ADECAB1796F80EC8570E67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitestconfig.py","Hash":"AAC7232A69EB9318444C54DDE2EC90F95B1880F2C2AF1C4F650F7672C30F2C67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\dbapi20.py","Hash":"1D2386D14D9D2F2F23DEADF234108F832C6231B50A84818B3C745A18853EA4C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\is64bit.py","Hash":"E1C57F6C090638F0A27D16E5E2AC97E90E5882976BAB4C9E86D5962C45D98D3F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\setuptestframework.py","Hash":"F4B59BB95C2E1E86816551008FFDA9AD20CF1FE492C2D639291FCAC30D6914B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\test_adodbapi_dbapi20.py","Hash":"79CB38C04AFD4D8D5A1914EC51EE5AC242AF2EAE8DF11667B50787100B7529A2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\tryconnection.py","Hash":"08B1969773CFB6198C780282631B7FBD4A35F5BA91A3892E3B0698D5169274AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitest.cpython-312.pyc","Hash":"449531371C89FC81DF0CC59DFD3448494D9B5AF993F7CE780AC96E31A0D03CB6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitestconfig.cpython-312.pyc","Hash":"8D2A6847898E210775B3C1CC6AC3BA57A893D8E5436CF354574011749A8511D7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\dbapi20.cpython-312.pyc","Hash":"64DF1B46EE9945EF9FB18E1E791C6091B68B6A84FFA83A673DBB31375D350FC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\is64bit.cpython-312.pyc","Hash":"DDBB94646026F50D7565C6BA5EB0A31257EEA238A9EFDA4EE3ED2ABC9B0A6E10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\setuptestframework.cpython-312.pyc","Hash":"C8E5BBC12C8FF7ACBC4D8640B9D609A63330E824C4558AEB8029FD732FB4290E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\test_adodbapi_dbapi20.cpython-312.pyc","Hash":"EE0A060B5CC1855E416D7DE6410A392992C9C512A68F2E89D93E0AAB8427243C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\tryconnection.cpython-312.pyc","Hash":"3933D526CFE15EAE2406CFDC98595ACFBC80CBFA7327E73296536C1B280C83DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\adodbapi.cpython-312.pyc","Hash":"DDE3D25EEC121CDA1E9B534EC770BA996380AAF00160E1CA1D603921706CD9F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\ado_consts.cpython-312.pyc","Hash":"E28519FDA572E55A834B4BCDAF1E3C47CA66028A9B88C91E333A2AD3C4ACA798"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\apibase.cpython-312.pyc","Hash":"6A7FE7D3C47DD80946EEFE2566CDE25C25E7AD1D2CD482769F6E541027DB6191"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\is64bit.cpython-312.pyc","Hash":"0BAB99C6110081ECB4E78E0C64460F4901CA768623585315DB250FA78D7AC693"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\process_connect_string.cpython-312.pyc","Hash":"517F5E4EB3E467BC6D339F6DF9B63A530AB7FC4BD83937780BD6C82CC0D89020"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\schema_table.cpython-312.pyc","Hash":"26A297EC040FA90311B7C80690B3EA0E9AB23AD78D8A7673BAFC963A48C8F629"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\setup.cpython-312.pyc","Hash":"9CD149FB60420A84776B150E9799E3BF6ACA8E85A6B8B3AFB3942B248FA062F5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\__init__.cpython-312.pyc","Hash":"ECC78AB7ED239BF3D24526054970ECE2D4D2F1B0466D2F242968002B3D617510"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\py.typed","Hash":"01BA4719C80B6FE911B091A7C05124B64EEECE964E09C058EF8F9805DACA546B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_cli.py","Hash":"B54336A70B2822B045D5E74BD75AD6CAA64863D8D8E17A0E17A1AE60DF07565C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_detector.py","Hash":"970F530B18F4D2481B31686F4D939626D64591D566F20A14B5709C37BA0D8A11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_user_agent.py","Hash":"7778A65926EB1B940446B56467CEC97719F8770884697B1CFBFC71759114452B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__init__.py","Hash":"6AC20C68D19AFE68E7616B0F8FAF835B26DC09D45303044DEC99FA32DFB89265"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__main__.py","Hash":"0B6429FED4C63B966F9F17FDD314AA42A7D18573FB3934D574723E40EB5576AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_cli.cpython-312.pyc","Hash":"D749D424F630405C41B6DB3791204650BEF0974E035BC31F64C5628A8933A4A7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_detector.cpython-312.pyc","Hash":"D2EA7F52E09FA19BC30C383A8CE7406B4F29ED04F5C4078AD23E80CB8DBF21DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_user_agent.cpython-312.pyc","Hash":"6360649BA9123A868D7F18C0301E6FAD9455ADBE1044FE4ECFF5058714970505"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__init__.cpython-312.pyc","Hash":"9A03F4CB3D9887E30B37DB057335F2A0823331061F6C98CE9D26F479258CE22F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__main__.cpython-312.pyc","Hash":"24C75CC5DB2F9CCDA445D19247F603B3C99746A83F2856BA6F7F080059DB36C0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\entry_points.txt","Hash":"7D10F7B1C5D1A18C9C87B13EED3F06B2C5DDB74DDE17B782B36DC12545B6A631"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\METADATA","Hash":"349737E4FBB11B582F1C7C45C9D925729D10CAD170704DA816119AD48C5DD98B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\RECORD","Hash":"E0C5229C0F434CCB47DCC5E8D04F3098767946DBBD978FA92334993830A57357"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\WHEEL","Hash":"CCEC20E2307ACD7DA453DD7437E70C6B08E2BC3EAD3BC3445AF135DA37B56D59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\licenses\\LICENSE","Hash":"A4581222EC03661FC20353AE443435936A03D48764583C282F0E31419D3A43EE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\impl.py","Hash":"EB32B7BA4AA27993FE187DEB56CF16AF8DFCB4FBFE63B4F5846802CA02A64BB2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\py.typed","Hash":"E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\types.py","Hash":"FFC2661C58B1E8C78CD5EEE144FEC195E11A1B2F771ACC06B7342FD3AF33298F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\utils.py","Hash":"C051D5F1EA4632A22B0BDA6AA1F4CEE2A968065775E063EF55BE52A5BDB91C92"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\_staggered.py","Hash":"6A3DDC4B01C40D7F3C50C7CEF5B51ABBDB5FAD102CCE18E0F7D76910C8803863"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__init__.py","Hash":"F30FBF99F793EC71AD6DB3C5283821A6BF0E1AC436537FF27D9097027674442B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\impl.cpython-312.pyc","Hash":"44B5FFBA78EE9161DA1F6181C98B6FBD8A170B4A0485C5F4A0559F1AB58DE0BE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\types.cpython-312.pyc","Hash":"5989A93893EB246C6CD659344C62B57F4C26F68633467A23FF243FFA617C9AEB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\utils.cpython-312.pyc","Hash":"F299F1232E935DD717C58588F2DB8F9B02730BDC911B6A3EB02193B8B45A4622"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\_staggered.cpython-312.pyc","Hash":"041A945667A49D34B951A6585FEE160F87F81E6ECA06F6563C27174C8C4BE25E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\__init__.cpython-312.pyc","Hash":"B7B959662B64BC799DBE1676B5E6F98A4073DA52DC887FD4B2B0FB69A7D2D8DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\METADATA","Hash":"E68D1BF48AEC9DCC2767343DEDEC25E12860085CBA180E10BC3D3BDD031602BA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\RECORD","Hash":"0939CBD125F0904D6AE35CA9FD47C8ABA9E9E9B91E850278EF953B375727CDFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\WHEEL","Hash":"10612F4A984562A5CAB36DFE91005EC8DA093F59EB4FC649290A22E69E4360BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\licenses\\LICENSE","Hash":"3B2F81FE21D181C499C59A256C8E1968455D6689D269AA85373BFB6AF41DA3BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\abc.py","Hash":"1218D92A687F41ADCB0F694CD1412958E23FD114C15559AB510934EDEEC30C28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\base_protocol.py","Hash":"88C31EC8C16E99DFF3F101E2E38A813878AF4879ADF394AD89090B183A742C64"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client.py","Hash":"61EAEFF40F0294666A3438C751698B7777B301FE8D43FC569BFA9C9EC33F8787"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_exceptions.py","Hash":"BD33E3AAEF7306266EFCDD78CF488EA7C20F999EB09DC4CC1229698CCD25C1E7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middlewares.py","Hash":"90FE4DF4233340F3063C813275E55488B5132ECC3C565F06AF8A8059876EDEF3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middleware_digest_auth.py","Hash":"A0D6D68F9B0182A420CD058FB7B65AAE2CAC62D858D7D1DA8FA56C588CFE2496"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_proto.py","Hash":"E2245A9166011C6094248F8B2AC2F5F69EEED4E4A1827D0C17F123EFEEB6B9DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_reqrep.py","Hash":"75153BCADC900440FAD5607BAE0B1852A736C17370505F52C9050CBDD39904CA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_ws.py","Hash":"35246F7732AB36B17713C1A82337BA8E20F83A1523F1C5988F828F073796A6FE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\compression_utils.py","Hash":"CC1F2D52B2FABBBDA34BCE79F5EDC6F0FA784036250D8FB7C5231BF08DE0C3FF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\connector.py","Hash":"49CC264EBC7D8DCBBB9181AD65F19EE171FC56765EB195D270DAFA53716055A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\cookiejar.py","Hash":"ED3A0ECC55983443ADFC409020BD0FBF27F33C6D0D79F1DA99358D3BF03877EA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\formdata.py","Hash":"CD1596D8E0D891679A84339DFA1C2B6BEFFF1148B3741D9B7FA8403209022A17"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\hdrs.py","Hash":"E841E8CF3985671A53B28FE892FFB62C2FF5BF832AD3FA4F1FBADEAA8AD022E1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\helpers.py","Hash":"587EF64942A5E4DE725DC6AB95C91E39093312935BF7C0D619DC4517BA8C0448"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http.py","Hash":"0875F116D3972BCE513628D891FA63BE309B2A525CDE120646C08502787CDE19"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_exceptions.py","Hash":"2359F2A29B75B185741AAA56DAB6B8A670A615C3AA3280C2E1D10B821124DA52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_parser.py","Hash":"0F8FF5637605C4EC879330A9785744FC1D50E621E8C36D38D2539D3C0BF97DA6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_websocket.py","Hash":"F2354DB21B6034F4839DA6F40DCD6500EEC716FB53EF2EFD7992A35175FA7B6F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_writer.py","Hash":"C465F010D23C01F118494F1C25D27FCD6AD991635ECB47C149797B5C1BED9E1F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\log.py","Hash":"05B34AC7D7B754C226D31623648D087010684BBC2375E21E49A88913BFAA2B68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\multipart.py","Hash":"C1436DBF370E052BDF3B28481D841DCAB9E8DBF0DB9BFEE8599A33DD1D788234"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload.py","Hash":"E7319CD9FB13C9B451818F3EC8850F3A3B95161BCDFB05E33EDB2268FB4BFD25"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload_streamer.py","Hash":"3C6A892ADFF571AFFB8BAA7552053C8EBA4ED6DA0EB791100D030E2BD2E3B55E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\py.typed","Hash":"B28C3DB284F03FD4FF80401049587B19BF3CE79874E0DC2686CD967BE2518193"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\pytest_plugin.py","Hash":"786851A32D1328D390DE6B5A6E4A68320B74253867543AF8D3A87F93266441EF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\resolver.py","Hash":"898D0E938B565B961BA460A6FAEF1DE47AA616234C9925FD182B9689E7EF0060"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\streams.py","Hash":"14C7F018CEA18A4B83BC0336A07C16E5D3E4B07479A6192893C9B3BDDF43ECB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tcp_helpers.py","Hash":"05269DA9559A0693050D15A785A691F78D4DF4C88367B6DD4EBC6009BD025BE3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\test_utils.py","Hash":"2D44FCF9EB425841CC9C8ABA4200E69573E09280BFCD34D9E32669D8E6CF3D98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tracing.py","Hash":"E26A2435329D5F962EA12AEF5671B80FB5933CCC1EF949581D563142346FE05C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\typedefs.py","Hash":"23E57A4B84FBDDF23FC2425F05888BEE8B44791BD51E649DB24F9860F47A163D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web.py","Hash":"82CCB14523D65778998CF51B391DDD206729D639B696D06D5F090F87DD5CA374"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_app.py","Hash":"D644C9E91255C66ED236F54E08F2D629AFA63F972C64B004415DF31C30B5AA13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_exceptions.py","Hash":"0AC106F3C75020D612169925084FFB6D980BD485631E8CB97654D25501873D14"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_fileresponse.py","Hash":"E6F95FF8E99F805C46E4ED731ABCE4F923D191BB39F22CCB95B425753F831D71"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_log.py","Hash":"949083B19DB1269EC7A92BA28DA4D9CAAC49D283563E1C31244D45546516C165"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_middlewares.py","Hash":"3887E79C21C98119CA8F30E31E873F57335C2EE55FF72F24BF9693CCCD951AF7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_protocol.py","Hash":"64A27FA5D0AE7906D705DD95318601A59908F74B2594D99D5C4AE5BF72E28F80"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_request.py","Hash":"00F9EDDF058F708617A0BC3456B548124F8D57B99C6AB7C5AA162267F942713D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_response.py","Hash":"78AA643C57D0C94B7F41B5E8B4D2E68F63AAAE80D02FB2DD01278384EAF92E74"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_routedef.py","Hash":"558018C3CAF0892A7008B8A081C3995E4063CCF37204AE151E6E209FC97D4076"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_runner.py","Hash":"3C651D66CFDDDAACCCDD39DBEB2090428C5FC2A41916E56BFCD18824166AF4CB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_server.py","Hash":"2DAC13E3B489B8B48862090058BFE1685807EA5572BA80F7CF2153BC16ADBEC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_urldispatcher.py","Hash":"F92C5F98875C2161514E2AB6CCECF148321DD720726C10F3EAE5F1B496B79A62"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_ws.py","Hash":"B75DB90128267F0A01331859C68FDE05E71314C4DDE2D48BA4435E39FD010F35"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\worker.py","Hash":"60AC0E0164F6178C892F6B10A2DA9DD376C6B7534411D35B78BF0B5AFDE20A10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cookie_helpers.py","Hash":"13A1C5CFEDE8D86EB9E5D110AE2EB9379D591EFA8D228C28072CE64943BFD1B5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cparser.pxd","Hash":"69CB3016CC16FD8415D8F7D577E94595CFD705E9B8F926FA5D18171E8A1C30AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_find_header.pxd","Hash":"D067F01423CDDB3C442933B5FCC039B18AB651FCEC1BC91C577693AAFC25CF78"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_headers.pxi","Hash":"9FDC44F2CA263E0F6FB5E8909AC5372056183DE08CFE5912E0445AF512EA3E59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.cp312-win_amd64.pyd","Hash":"9E57D4CAD3B16E6D18444CDE0A6D03D12AB3CF1DB4B113EC1D941676555C4A86"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.pyx","Hash":"6E63B556CC67300E6B21336F85C0D8D5210F714D459941D8725C850C35F82393"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.cp312-win_amd64.pyd","Hash":"B10CC875FF572EBA927EC4DAE177B479906983856CA978CE327AD93F5401A9DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.pyx","Hash":"16686A44BBFEAB2BCBD8126F570935DBC545AB060C6F56F5BC72CF0ADDDAC170"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\__init__.py","Hash":"7DDD3DA8369592DBD4A04D9ADA4629CE54D38779FC05ECEF6CBEEB7A3E26D46E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\helpers.py","Hash":"94C0DBA6265E7E61D318DC63A5EE8AD3D665174E3C2B1CDC3AF6E1F9962ABE0D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.cp312-win_amd64.pyd","Hash":"7D9E6A8259D16DFEE829D40B491646D19774D1FC3C6D72E308EF152B375691C6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pxd","Hash":"B01999D409B29BD916E067BC963D5F2D9EE63CFC9AE0BCCB769910131417BF93"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pyx","Hash":"0478CEB55D0ED30EF1A7DA742CD003449BC69A07CF9FDB06789BD2B347CBFFFE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\models.py","Hash":"8092EC93191429A91816C54C76339C9528EDE35AD059108BE117D107FC26C0ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\reader.py","Hash":"782E2A4B4739B0E790D9E6C01CB681A48693545692297EFDA58DB1BE1
    ... command output truncated for persistence ...
    les\\zod\\v4\\locales\\no.js","Hash":"F358E5586940350EE25A05DB184565D23EB1C66903E182EBEC812172F31CB55A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.cjs","Hash":"4608FAA8ED3D006312A7A6D7104765B111E32150138C388795327C69C5E79314"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.js","Hash":"66ED8C3CE00B2E9971ED5A17F002937405D8CDFEB399EBE012DB9D2317F42146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.cjs","Hash":"9C369C4AB4F89DF3339DAE388E2BB2EDB7E72A4842B780890DD5CE733AF53A42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.js","Hash":"B7F82CF9F747785BEEEC05CD31D3D7493C52BD3647598924141568F148C07222"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.cjs","Hash":"B328AA16B991681BC0538E1034AF3D61704434F5F10FA2D3509456314CB3C460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.js","Hash":"1C15B81FCCE0CDC59DBCCA18DF5C4ECF4E176FC3FB7668207B9BA54DF43CCE46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.cjs","Hash":"8F91C3DDD94D52EC29708A2EFA4F6D0DFBC4ECD856708ECA843C0BAE031687F1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.js","Hash":"ABC52DB767B9DD938954776728EA7480CDCAB569A5A17664F60E5A2C1D63E60B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.cjs","Hash":"6AF7063F00EDE92BF48760FDE31B1FA61506BE18254E38E2AE6FCF7AAB997D89"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.js","Hash":"93A820F60D571607BF34B69198F5B24617475584C0B22C0F8D160FCDEF096A46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.cjs","Hash":"49F3E5315B019A14CD429729C81CAC5DE6996888AC1D9954219B15757177970E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.js","Hash":"54751D2866171C9C7CE1A72868DEC09EFA54D1B2B67401767594C5B360ACA38A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.cjs","Hash":"6CC82A211A5A72040148CFD929E1EC846FB1EA6C57388C7BF10AAE7F16F4D3A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.js","Hash":"40A019B53BD1684FD4B750DB87021520DD5D710F714010C0A594E5BCF5787478"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.cjs","Hash":"1CA6C89C6D63A2B8D22402F415CF99B153660F3986DD8A573F7F91BA1A28ACCA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.js","Hash":"AE7C49242E70149434C9051DD00209AFBD517D98BA54C13692371A5340B616DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.cjs","Hash":"F987D45D2948B9C1ECC666CBEC7F2470DABBD58A507391820FFD38F70C9DCE0C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.js","Hash":"490CA48F8AAE3AED660758B32856D49A9FC5C7E255DAD220E75ABAEF8C35140B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.cjs","Hash":"C637D45FD8DF36D8AFB549ADEB217085255CDC2FECC8DAC348A50786C73099BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.js","Hash":"448F36996BB0D159489B34AD7D86DF03E520A13E43B1C98EA2FB18D7ED4A3C95"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.cjs","Hash":"CEFEACA1216517FB545069408F4DF6861BE08DF745882360B6EA07F882B87A98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.js","Hash":"8B6E1BC033FDAEFB1ACFC7EDF88C9F53C3A50CC892066EFFDAB306103E994D42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.cjs","Hash":"8F8D44284F22935F9941DC5F242892C22A33CCCE8D6CEC0AF6FD379EAEB3282B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.js","Hash":"9A5C9A3B18B8CCDED28D66033575B22D823DF17A7AFA8BB9A733F31FE071462F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.cjs","Hash":"CE34BFCF9BE95CA74BF5034D45F957F291A5705997067A11D76740E6786438F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.js","Hash":"913CC4962DDF5CB54ED694D04B7008493EF401D3333B26426B32F4890712574E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.cjs","Hash":"CF158CDBCA312AF9F2B879F78B09EBE189FABC272E67DBDE59ACD790DA883DAC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.js","Hash":"445ABFED18C5A9D79143B02C9CF9C171B41FB5DFF8FFC2CB59B7AEF7203E5A7F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.cjs","Hash":"E3343BC4BEC8B59AA1CB5EA270D38D816F2AC41A05CD9F9222A4567BC919A4D4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.js","Hash":"BCA07607A27F518F19877DD9C2235FADA9C73EB56896F0F6E274781FAB71D64E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.cjs","Hash":"0565126E33D30FD26046FD5399FE6293E8827FA846C3A7FF414E4E63ACBFBF0A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.ts","Hash":"6484B25A0DE66353FF65D498318289E1EE89515BD6105C73D64DDDFFF8835699"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.js","Hash":"9391169FFBC72F777A83230B6FFCC3F4CF46AB5945EC540DE9EF4609DCA1F4CC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.cjs","Hash":"B8483F06866654D53B689B0540492E2424CB4A128922781084365FE52ED443AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.js","Hash":"1E59BA41296AEB5B6142A6E5ED84712931E33E54AB0B9AE5D83FAF436FC3D968"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.cjs","Hash":"7D5C4E0FC0703E269FD2C98087187535D96D705BE0F5B53B7B8CB403CF8D5843"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.js","Hash":"D37ED2C93408E0A6B6E1CD290117A6F0E9D7B2C83509CD34B502E1DD94899C87"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.cjs","Hash":"5694B9FD46B14F8645E241714B31B0AD1F06ED63122344906AA07C568E012BD3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.js","Hash":"2CBE07635B03064FFAD0BFCC98D2D570F3264B9CD3E22BBD5C160CD0343F7872"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.cjs","Hash":"3019737524157CEC5925E8D7886DE8BD67AC21F923A1762505064DC93EBED177"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.js","Hash":"15939ADAF263E0869C602D4B34C206178A235B8BEC11C8207CCD3FA50DE3A141"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.cjs","Hash":"8AB657A1E641ACC9F57B886B7B2ED47A96ED9A7677426A3047F14EDEC5041BB8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.js","Hash":"88B33F6527C1A2FAAF159568330CF727C448DC468EAC72142A6FB24F8714AC1E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.cjs","Hash":"1CB0D539C55DD7DEF2507F008879542FAF121A4E2D0EDEF87A8A9698A9A36517"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.js","Hash":"8FC02F2BD4D92F46B24B8D82DA0EE95C962FC80C14DD7DD469500E14DE08D320"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.cjs","Hash":"D538244C13F88F72AA9B540F324590F546CE5649CC4540C9A439CB6B126384C7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.js","Hash":"01D9B119E318D8B9F1A8FA720D06424457429425A61D0730984B750E6A5EDF7D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.cjs","Hash":"EE96B7E28FC2182E1339E99AD95F6080B94645CDC187FE3F5FBB01BF9CD2A589"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.cts","Hash":"54EBE0B8BA6CC79583D3EB3C4953768C8936A7084811F9E52D68518FB8AA0712"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.ts","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.js","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.cjs","Hash":"41171FB2495686F645DCCB177AE5F6462965D073C039EBB3DF7D9B3C990BC6C2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.cts","Hash":"D50434C282F9E0CFE9D728F6E7A12988BFC6DE7BE655F40AD44D6BEE6F9FE9A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.ts","Hash":"DDBF61F8FB60C82085677C1EA3393C534F3885F61FF7EBB4559575A03F82A4CF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.js","Hash":"52D5C50A16FF2A4A6C1615CF6933BE996C2FC20C7A7CC42221AB00A56A1072A4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.cjs","Hash":"FB888413040C7FB36BDA2DA5B9BF7099934C8A08018A4A1DFF7D9AF3DDA3DFFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.cts","Hash":"92FB16AB5734BBA32A01CC9E89FA31CB8E3950FD319B9833461F971AAD6FB46C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.ts","Hash":"8662AB9738E720AA98B8A5879937384AC8B18BD869F638B9BB2331134E79014C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.js","Hash":"DD49D549AE82EF175A20A0E6398770CD4968D3DC713DA67CA3DD3EC94B869458"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.cjs","Hash":"892311C6152CE5335814D29CFF1453A517A44BEF13696E11FB8B030775EF8C11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.cts","Hash":"7193693206753A2F92EBDC425C727E8A24FB41AE95D9110C2831EA6AD95458BC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.ts","Hash":"1F9D305373B472DE09EBE9D1734CF01ED5C1E83FE8DEE737759342CB0FA57FA8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.js","Hash":"AB008C757DB2D32840BDFC270AD433010D8A71EAC5C2DCE9A7509DCEE087CD68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.cjs","Hash":"55796BD10E089338C913B0F62E96C2C8CE05691A780997109B11BEABDBB5EE81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.cts","Hash":"8D48E5AE9380F13706B6791D3D0F8791F1234EF95E272EB9A3984DC34CB26A54"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.ts","Hash":"4AAAB6CF43AE5F4A414F9ED1C7133EAE08663CA7C58D5783662E0F0EEED24AEE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.js","Hash":"161B1B012A5354AD990F4BA6181835D4A186D79055DF35A5004036F83C17F66B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.cjs","Hash":"429B861F1D159FE1FDBB977ED4FBCA5C11641D4DF45D80D453768F8B0E710786"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.cts","Hash":"0F29E474BA3555DD52AD61783DC6277683DD19C36473589D6FE2D29E06D99F5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.ts","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.js","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.cjs","Hash":"9B8F6E3AE34DD9035DC7C4023DED84C655236121C32A66DF3739DC28240EC460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.cts","Hash":"17A9A3FE407D0E6BFC00F7E480E6090EFD455CD1CE4204572543D0492D17A721"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.ts","Hash":"3F2F3B037CD2BA39395AA6628FB616F4642AE8CBAB3B0F9EF786213745538658"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.js","Hash":"24ACF58A401645BAAAB9846987E5387CDF7C9E659E2E0AA3B3B6B8AC5555A5ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.cjs","Hash":"7D8217F1F00486D3EF62F12BF425C09ADA8906A99D47EE19D2361C7CB78D45B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.cts","Hash":"E2F75D2A4398AB938E6ACF260AA309EE3C8E1BECB1E543611D158403A83B0264"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.ts","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.js","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.cjs","Hash":"06FC34C10FB14CB50B09C525822886593FD501D9D9E964DEC8F2DFC67C58F399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.cts","Hash":"E954D72F6CB37823E76F2D38FB3A754AD5F7EE8848911C6503D797C3479CCC8A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.ts","Hash":"47DEEBF947C136A77A88AFB2E1D45B538C1050D12299C2860BD93178EB074A68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.js","Hash":"5614339BBEC6B9BE13ED1809E1215FE44D78E99F5F0EEE848C0BB3B25DC1C9B6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.cjs","Hash":"7C8D8F6E8B841A620BB49DE3D58BD1E97D0E8AACFA1F051747D7AE47B893E857"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.cts","Hash":"067A4A6299BFB7102F10533628B365F3C30C3B6C31ACE63AA986FFAB057990C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.ts","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.js","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\LICENSE","Hash":"03CC9A630489A2544B799548A0E8B134F382FE09FA06DC22B339091B28B8F4A8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\package.json","Hash":"14BD31FDB08C61E75573C0B8360D5CA15D80FC7B2B59BE02F5768A14195C7DA9"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.md","Hash":"35F95EFD74F17E67D7994536EDFE7CC199262E300636E27C0CE9CFF933F8BC13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.v3.md","Hash":"9F9B4F1BBF4F88E865202476B5764D643A033359381D2C1D383E8B95EE9C0C07"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.mts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.ts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js","Hash":"CF39189063FD7FB19F7A102DF82F8AFEAEC64F62569F2A641CB930D2D9209136"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js.map","Hash":"AF64523B5367E535446CAF736C2D0449C2083BA5446823C0D7C1BC6E5F87663A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs","Hash":"844B87D16CAC9C3064C55C9131624B45C4073AF417528A8944DEBDE591AB2C43"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs.map","Hash":"B4D20A64777F32B7E54E4355B9A4A995837B69D234DDDBDFDED68FC13D326F28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.mts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.ts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js","Hash":"64BB2E472ED404426167036115CA64FAFB7751EA8487676FA33FC6A8F9042578"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js.map","Hash":"09D6894315D3EB88A35BFC8465233B102B1E8B511F938C5AB16BBF77691EF188"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs","Hash":"FA4C302ED72ACE7A2D5189204AD156A3BBC24274C1C23ED9573D30874A24A4E6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs.map","Hash":"3839BC5EBCF7EA8D3BF09B18778F9CC24C176BEEBEFEA53817D1A221900B8231"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\favicon.svg","Hash":"61BC9A161DE58248288E6905425D7180F0624C2865007B97D763FDAC12043A66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\icons.svg","Hash":"7CA2D67C9C3AEBF50CDC8709EE8AACF8CDB8CC7EA6325EA94939CAEF5DA1C53D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.css","Hash":"C2571CE7245629994B8ADC84F6C48E1920F047A4E7E29C89A4AEB51EEB1B5433"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.jsx","Hash":"0D444E6C03ED0D789EEF3BD62EA3E608B45ECE7F33D7FB5072520B97504FA4A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\index.css","Hash":"BB7BD2803D47660E0C691A311C99E04126653B6AD77BDD24D6A5151352FCD852"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\main.jsx","Hash":"AE81F1C01F2C8018A1BA5CF73171921C8982D90B049BB6B039EA82F8E1DEC958"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\hero.png","Hash":"881FFBCAAFC212E49ADDAD08846A5B82761355FA20624253AF3477BA33262C5C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\react.svg","Hash":"35EF61ED53B323AE94A16A8EC659B3D0AF3880698791133F23B084085AB1C2E5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\vite.svg","Hash":"2F1F6C6F90A0EF7422CBB4CFAFCD8AD329C507A18AFDC34CC21FA72179B9C54A"}]
    ✓ • 9m 14s

## Activity

    $ Get-ChildItem -File -Recurse -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.FullName -ne (Join-Path (Get-Location) 'AGENTS.md') } | Get-FileHash -Algorithm SHA256 | Select-Object Path,Hash | ConvertTo-Json -Compress
    [{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\.gitignore","Hash":"46D4560B15C60A38A1EA0AAE6EAB34CB8BDD0D31E190DEF1A30B6FD3F98D03D2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\README.md","Hash":"F6B0F49A3B96F4FD625452FFAA17FFD04D12FD36C797F8BB54BB63C7E601E061"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.env.example","Hash":"763CC5A2D0E88FE136E5D1864EBC15E42499C2C34158C99E507C80CD9986ABE0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\requirements.txt","Hash":"77D7D081F98FAC599540194CAF4570D85B33FACC3A477D6F01CDD14D955BA399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\pyvenv.cfg","Hash":"FFC827B3BAE557BB43EB008B55F8BB589EB7549217111C092A15729A813FF1A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\ckzg.cp312-win_amd64.pyd","Hash":"D470EC52E0A3797D232447F5137E695A037E737DF8A52B476621E97575E4E7B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\py.py","Hash":"B71675B5D9845BA0814E9E88767F88DAC3B3CC0D3128DA028BD45EDBB523E871"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pythoncom.py","Hash":"0F83837C03F3E0EF8A0B9533CA0491A50512239B9286E6E495223FE52BF5157B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\PyWin32.chm","Hash":"5FC300B0A685849440CCA067D1047E1845D1A128609DD13A35083A2EA8734D52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.pth","Hash":"E7CD73DF98B91C407DFD96D1F4DD18B7F9A60F29902B92CF5ECE79B6EB637B81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.version.txt","Hash":"A8E207989F99B64C66143363E2D44EF47F878661736351DEF81F4D5D8178B0AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\typing_extensions.py","Hash":"4040CA1A1ECBEE00D1385C12A93084D1C5BD46F0B774F07E5AE7E91C4F55E696"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\_cffi_backend.cp312-win_amd64.pyd","Hash":"9AF5E4F68A41F26B726F2E9424F9D58A4F5666189F6A48BE95F406B257102AEC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\adodbapi.py","Hash":"4F5717C2B086ECDB1B047E17CAA4644BB3D02827CD2DA0E602D9D1E38543081D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\ado_consts.py","Hash":"B17F32031D4228F7876E5D4F9E42BB6B63C14F0C2CFFE0E127F2A1D5AE7CD233"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\apibase.py","Hash":"76A7978497AF857658CDEF11B369D587431244C8EBF255318A30AEFF10875F9E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\is64bit.py","Hash":"28B4C15F34074AC0EC7D2B50BC22FE5F1813830951C49CBB47A9FE7459AABC5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\license.txt","Hash":"5EA2F23C7F00C3006BACF267183E816D8D4B6DC95EA57A4DDB0FF81DE6D8719E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\process_connect_string.py","Hash":"96D129297D86875221C7760ABEC5565423C993A7CE3D472DCD950A0B4AB63058"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\readme.txt","Hash":"59BBC9BE054C0387E5FD90F39FF3EED05D634C0076FBCE36585049758C7D15B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\schema_table.py","Hash":"C3D5AF8608DEBD02B3FAD0A380A688A071AFA04C3E545E6333D99EBAB63B2C8D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\setup.py","Hash":"2B8D5503FD492A5494649525FD02AB1E152F6C5D09479B6555E820EFFFE2D625"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__init__.py","Hash":"E296417B2FD89CFE289F4A96FEE61D2BC18A3DD0CC121B8468CDD4226115BD66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_print.py","Hash":"0E603B186EDB01E32E51186BC7066E494E72B03D142F8A6DFAB08B80E1345146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_table_names.py","Hash":"2DB27C7AF547388BB8C34B6ADBDB4A2607D8D38D52004A18EB758A86B7DE7875"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_read.py","Hash":"5A6F50E3303D1EEBDF5177D8C066F4D39D304BD11E2A189205A545F0005D513E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_write.py","Hash":"89DFF1B87D985AFC36736DADAC22408CFB39812CA67AAE055A8BD2CE3A4B92B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_print.cpython-312.pyc","Hash":"71C6075A59EB0AE51A0F6F914B805463FB14E489A618090EB2C503EFCEFEC8A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_table_names.cpython-312.pyc","Hash":"2EFACA465571067677ACE6625B21CCEDF5DE818F6B018C510F71E8367A648534"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_read.cpython-312.pyc","Hash":"4285170DA5AAFB741C495D783FF6778287F5B03DDFC2C972027A6F324F2B32C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_write.cpython-312.pyc","Hash":"12E44B3DA4A9EA02A035FED8D4DBC511D56037BE3A84077BE0EDBDB1169C5B1D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitest.py","Hash":"678E2F35232EC761DD782CE9484FF6BFE82B499D48ADECAB1796F80EC8570E67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitestconfig.py","Hash":"AAC7232A69EB9318444C54DDE2EC90F95B1880F2C2AF1C4F650F7672C30F2C67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\dbapi20.py","Hash":"1D2386D14D9D2F2F23DEADF234108F832C6231B50A84818B3C745A18853EA4C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\is64bit.py","Hash":"E1C57F6C090638F0A27D16E5E2AC97E90E5882976BAB4C9E86D5962C45D98D3F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\setuptestframework.py","Hash":"F4B59BB95C2E1E86816551008FFDA9AD20CF1FE492C2D639291FCAC30D6914B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\test_adodbapi_dbapi20.py","Hash":"79CB38C04AFD4D8D5A1914EC51EE5AC242AF2EAE8DF11667B50787100B7529A2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\tryconnection.py","Hash":"08B1969773CFB6198C780282631B7FBD4A35F5BA91A3892E3B0698D5169274AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitest.cpython-312.pyc","Hash":"449531371C89FC81DF0CC59DFD3448494D9B5AF993F7CE780AC96E31A0D03CB6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitestconfig.cpython-312.pyc","Hash":"8D2A6847898E210775B3C1CC6AC3BA57A893D8E5436CF354574011749A8511D7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\dbapi20.cpython-312.pyc","Hash":"64DF1B46EE9945EF9FB18E1E791C6091B68B6A84FFA83A673DBB31375D350FC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\is64bit.cpython-312.pyc","Hash":"DDBB94646026F50D7565C6BA5EB0A31257EEA238A9EFDA4EE3ED2ABC9B0A6E10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\setuptestframework.cpython-312.pyc","Hash":"C8E5BBC12C8FF7ACBC4D8640B9D609A63330E824C4558AEB8029FD732FB4290E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\test_adodbapi_dbapi20.cpython-312.pyc","Hash":"EE0A060B5CC1855E416D7DE6410A392992C9C512A68F2E89D93E0AAB8427243C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\tryconnection.cpython-312.pyc","Hash":"3933D526CFE15EAE2406CFDC98595ACFBC80CBFA7327E73296536C1B280C83DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\adodbapi.cpython-312.pyc","Hash":"DDE3D25EEC121CDA1E9B534EC770BA996380AAF00160E1CA1D603921706CD9F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\ado_consts.cpython-312.pyc","Hash":"E28519FDA572E55A834B4BCDAF1E3C47CA66028A9B88C91E333A2AD3C4ACA798"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\apibase.cpython-312.pyc","Hash":"6A7FE7D3C47DD80946EEFE2566CDE25C25E7AD1D2CD482769F6E541027DB6191"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\is64bit.cpython-312.pyc","Hash":"0BAB99C6110081ECB4E78E0C64460F4901CA768623585315DB250FA78D7AC693"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\process_connect_string.cpython-312.pyc","Hash":"517F5E4EB3E467BC6D339F6DF9B63A530AB7FC4BD83937780BD6C82CC0D89020"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\schema_table.cpython-312.pyc","Hash":"26A297EC040FA90311B7C80690B3EA0E9AB23AD78D8A7673BAFC963A48C8F629"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\setup.cpython-312.pyc","Hash":"9CD149FB60420A84776B150E9799E3BF6ACA8E85A6B8B3AFB3942B248FA062F5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\__init__.cpython-312.pyc","Hash":"ECC78AB7ED239BF3D24526054970ECE2D4D2F1B0466D2F242968002B3D617510"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\py.typed","Hash":"01BA4719C80B6FE911B091A7C05124B64EEECE964E09C058EF8F9805DACA546B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_cli.py","Hash":"B54336A70B2822B045D5E74BD75AD6CAA64863D8D8E17A0E17A1AE60DF07565C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_detector.py","Hash":"970F530B18F4D2481B31686F4D939626D64591D566F20A14B5709C37BA0D8A11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_user_agent.py","Hash":"7778A65926EB1B940446B56467CEC97719F8770884697B1CFBFC71759114452B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__init__.py","Hash":"6AC20C68D19AFE68E7616B0F8FAF835B26DC09D45303044DEC99FA32DFB89265"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__main__.py","Hash":"0B6429FED4C63B966F9F17FDD314AA42A7D18573FB3934D574723E40EB5576AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_cli.cpython-312.pyc","Hash":"D749D424F630405C41B6DB3791204650BEF0974E035BC31F64C5628A8933A4A7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_detector.cpython-312.pyc","Hash":"D2EA7F52E09FA19BC30C383A8CE7406B4F29ED04F5C4078AD23E80CB8DBF21DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_user_agent.cpython-312.pyc","Hash":"6360649BA9123A868D7F18C0301E6FAD9455ADBE1044FE4ECFF5058714970505"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__init__.cpython-312.pyc","Hash":"9A03F4CB3D9887E30B37DB057335F2A0823331061F6C98CE9D26F479258CE22F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__main__.cpython-312.pyc","Hash":"24C75CC5DB2F9CCDA445D19247F603B3C99746A83F2856BA6F7F080059DB36C0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\entry_points.txt","Hash":"7D10F7B1C5D1A18C9C87B13EED3F06B2C5DDB74DDE17B782B36DC12545B6A631"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\METADATA","Hash":"349737E4FBB11B582F1C7C45C9D925729D10CAD170704DA816119AD48C5DD98B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\RECORD","Hash":"E0C5229C0F434CCB47DCC5E8D04F3098767946DBBD978FA92334993830A57357"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\WHEEL","Hash":"CCEC20E2307ACD7DA453DD7437E70C6B08E2BC3EAD3BC3445AF135DA37B56D59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\licenses\\LICENSE","Hash":"A4581222EC03661FC20353AE443435936A03D48764583C282F0E31419D3A43EE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\impl.py","Hash":"EB32B7BA4AA27993FE187DEB56CF16AF8DFCB4FBFE63B4F5846802CA02A64BB2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\py.typed","Hash":"E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\types.py","Hash":"FFC2661C58B1E8C78CD5EEE144FEC195E11A1B2F771ACC06B7342FD3AF33298F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\utils.py","Hash":"C051D5F1EA4632A22B0BDA6AA1F4CEE2A968065775E063EF55BE52A5BDB91C92"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\_staggered.py","Hash":"6A3DDC4B01C40D7F3C50C7CEF5B51ABBDB5FAD102CCE18E0F7D76910C8803863"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__init__.py","Hash":"F30FBF99F793EC71AD6DB3C5283821A6BF0E1AC436537FF27D9097027674442B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\impl.cpython-312.pyc","Hash":"44B5FFBA78EE9161DA1F6181C98B6FBD8A170B4A0485C5F4A0559F1AB58DE0BE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\types.cpython-312.pyc","Hash":"5989A93893EB246C6CD659344C62B57F4C26F68633467A23FF243FFA617C9AEB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\utils.cpython-312.pyc","Hash":"F299F1232E935DD717C58588F2DB8F9B02730BDC911B6A3EB02193B8B45A4622"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\_staggered.cpython-312.pyc","Hash":"041A945667A49D34B951A6585FEE160F87F81E6ECA06F6563C27174C8C4BE25E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\__init__.cpython-312.pyc","Hash":"B7B959662B64BC799DBE1676B5E6F98A4073DA52DC887FD4B2B0FB69A7D2D8DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\METADATA","Hash":"E68D1BF48AEC9DCC2767343DEDEC25E12860085CBA180E10BC3D3BDD031602BA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\RECORD","Hash":"0939CBD125F0904D6AE35CA9FD47C8ABA9E9E9B91E850278EF953B375727CDFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\WHEEL","Hash":"10612F4A984562A5CAB36DFE91005EC8DA093F59EB4FC649290A22E69E4360BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\licenses\\LICENSE","Hash":"3B2F81FE21D181C499C59A256C8E1968455D6689D269AA85373BFB6AF41DA3BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\abc.py","Hash":"1218D92A687F41ADCB0F694CD1412958E23FD114C15559AB510934EDEEC30C28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\base_protocol.py","Hash":"88C31EC8C16E99DFF3F101E2E38A813878AF4879ADF394AD89090B183A742C64"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client.py","Hash":"61EAEFF40F0294666A3438C751698B7777B301FE8D43FC569BFA9C9EC33F8787"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_exceptions.py","Hash":"BD33E3AAEF7306266EFCDD78CF488EA7C20F999EB09DC4CC1229698CCD25C1E7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middlewares.py","Hash":"90FE4DF4233340F3063C813275E55488B5132ECC3C565F06AF8A8059876EDEF3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middleware_digest_auth.py","Hash":"A0D6D68F9B0182A420CD058FB7B65AAE2CAC62D858D7D1DA8FA56C588CFE2496"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_proto.py","Hash":"E2245A9166011C6094248F8B2AC2F5F69EEED4E4A1827D0C17F123EFEEB6B9DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_reqrep.py","Hash":"75153BCADC900440FAD5607BAE0B1852A736C17370505F52C9050CBDD39904CA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_ws.py","Hash":"35246F7732AB36B17713C1A82337BA8E20F83A1523F1C5988F828F073796A6FE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\compression_utils.py","Hash":"CC1F2D52B2FABBBDA34BCE79F5EDC6F0FA784036250D8FB7C5231BF08DE0C3FF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\connector.py","Hash":"49CC264EBC7D8DCBBB9181AD65F19EE171FC56765EB195D270DAFA53716055A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\cookiejar.py","Hash":"ED3A0ECC55983443ADFC409020BD0FBF27F33C6D0D79F1DA99358D3BF03877EA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\formdata.py","Hash":"CD1596D8E0D891679A84339DFA1C2B6BEFFF1148B3741D9B7FA8403209022A17"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\hdrs.py","Hash":"E841E8CF3985671A53B28FE892FFB62C2FF5BF832AD3FA4F1FBADEAA8AD022E1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\helpers.py","Hash":"587EF64942A5E4DE725DC6AB95C91E39093312935BF7C0D619DC4517BA8C0448"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http.py","Hash":"0875F116D3972BCE513628D891FA63BE309B2A525CDE120646C08502787CDE19"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_exceptions.py","Hash":"2359F2A29B75B185741AAA56DAB6B8A670A615C3AA3280C2E1D10B821124DA52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_parser.py","Hash":"0F8FF5637605C4EC879330A9785744FC1D50E621E8C36D38D2539D3C0BF97DA6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_websocket.py","Hash":"F2354DB21B6034F4839DA6F40DCD6500EEC716FB53EF2EFD7992A35175FA7B6F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_writer.py","Hash":"C465F010D23C01F118494F1C25D27FCD6AD991635ECB47C149797B5C1BED9E1F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\log.py","Hash":"05B34AC7D7B754C226D31623648D087010684BBC2375E21E49A88913BFAA2B68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\multipart.py","Hash":"C1436DBF370E052BDF3B28481D841DCAB9E8DBF0DB9BFEE8599A33DD1D788234"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload.py","Hash":"E7319CD9FB13C9B451818F3EC8850F3A3B95161BCDFB05E33EDB2268FB4BFD25"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload_streamer.py","Hash":"3C6A892ADFF571AFFB8BAA7552053C8EBA4ED6DA0EB791100D030E2BD2E3B55E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\py.typed","Hash":"B28C3DB284F03FD4FF80401049587B19BF3CE79874E0DC2686CD967BE2518193"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\pytest_plugin.py","Hash":"786851A32D1328D390DE6B5A6E4A68320B74253867543AF8D3A87F93266441EF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\resolver.py","Hash":"898D0E938B565B961BA460A6FAEF1DE47AA616234C9925FD182B9689E7EF0060"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\streams.py","Hash":"14C7F018CEA18A4B83BC0336A07C16E5D3E4B07479A6192893C9B3BDDF43ECB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tcp_helpers.py","Hash":"05269DA9559A0693050D15A785A691F78D4DF4C88367B6DD4EBC6009BD025BE3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\test_utils.py","Hash":"2D44FCF9EB425841CC9C8ABA4200E69573E09280BFCD34D9E32669D8E6CF3D98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tracing.py","Hash":"E26A2435329D5F962EA12AEF5671B80FB5933CCC1EF949581D563142346FE05C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\typedefs.py","Hash":"23E57A4B84FBDDF23FC2425F05888BEE8B44791BD51E649DB24F9860F47A163D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web.py","Hash":"82CCB14523D65778998CF51B391DDD206729D639B696D06D5F090F87DD5CA374"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_app.py","Hash":"D644C9E91255C66ED236F54E08F2D629AFA63F972C64B004415DF31C30B5AA13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_exceptions.py","Hash":"0AC106F3C75020D612169925084FFB6D980BD485631E8CB97654D25501873D14"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_fileresponse.py","Hash":"E6F95FF8E99F805C46E4ED731ABCE4F923D191BB39F22CCB95B425753F831D71"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_log.py","Hash":"949083B19DB1269EC7A92BA28DA4D9CAAC49D283563E1C31244D45546516C165"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_middlewares.py","Hash":"3887E79C21C98119CA8F30E31E873F57335C2EE55FF72F24BF9693CCCD951AF7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_protocol.py","Hash":"64A27FA5D0AE7906D705DD95318601A59908F74B2594D99D5C4AE5BF72E28F80"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_request.py","Hash":"00F9EDDF058F708617A0BC3456B548124F8D57B99C6AB7C5AA162267F942713D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_response.py","Hash":"78AA643C57D0C94B7F41B5E8B4D2E68F63AAAE80D02FB2DD01278384EAF92E74"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_routedef.py","Hash":"558018C3CAF0892A7008B8A081C3995E4063CCF37204AE151E6E209FC97D4076"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_runner.py","Hash":"3C651D66CFDDDAACCCDD39DBEB2090428C5FC2A41916E56BFCD18824166AF4CB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_server.py","Hash":"2DAC13E3B489B8B48862090058BFE1685807EA5572BA80F7CF2153BC16ADBEC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_urldispatcher.py","Hash":"F92C5F98875C2161514E2AB6CCECF148321DD720726C10F3EAE5F1B496B79A62"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_ws.py","Hash":"B75DB90128267F0A01331859C68FDE05E71314C4DDE2D48BA4435E39FD010F35"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\worker.py","Hash":"60AC0E0164F6178C892F6B10A2DA9DD376C6B7534411D35B78BF0B5AFDE20A10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cookie_helpers.py","Hash":"13A1C5CFEDE8D86EB9E5D110AE2EB9379D591EFA8D228C28072CE64943BFD1B5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cparser.pxd","Hash":"69CB3016CC16FD8415D8F7D577E94595CFD705E9B8F926FA5D18171E8A1C30AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_find_header.pxd","Hash":"D067F01423CDDB3C442933B5FCC039B18AB651FCEC1BC91C577693AAFC25CF78"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_headers.pxi","Hash":"9FDC44F2CA263E0F6FB5E8909AC5372056183DE08CFE5912E0445AF512EA3E59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.cp312-win_amd64.pyd","Hash":"9E57D4CAD3B16E6D18444CDE0A6D03D12AB3CF1DB4B113EC1D941676555C4A86"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.pyx","Hash":"6E63B556CC67300E6B21336F85C0D8D5210F714D459941D8725C850C35F82393"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.cp312-win_amd64.pyd","Hash":"B10CC875FF572EBA927EC4DAE177B479906983856CA978CE327AD93F5401A9DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.pyx","Hash":"16686A44BBFEAB2BCBD8126F570935DBC545AB060C6F56F5BC72CF0ADDDAC170"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\__init__.py","Hash":"7DDD3DA8369592DBD4A04D9ADA4629CE54D38779FC05ECEF6CBEEB7A3E26D46E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\helpers.py","Hash":"94C0DBA6265E7E61D318DC63A5EE8AD3D665174E3C2B1CDC3AF6E1F9962ABE0D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.cp312-win_amd64.pyd","Hash":"7D9E6A8259D16DFEE829D40B491646D19774D1FC3C6D72E308EF152B375691C6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pxd","Hash":"B01999D409B29BD916E067BC963D5F2D9EE63CFC9AE0BCCB769910131417BF93"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pyx","Hash":"0478CEB55D0ED30EF1A7DA742CD003449BC69A07CF9FDB06789BD2B347CBFFFE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\models.py","Hash":"8092EC93191429A91816C54C76339C9528EDE35AD059108BE117D107FC26C0ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\reader.py","Hash":"782E2A4B4739B0E790D9E6C01CB681A48693545692297EFDA58DB1BE1
    ... command output truncated for persistence ...
    les\\zod\\v4\\locales\\no.js","Hash":"F358E5586940350EE25A05DB184565D23EB1C66903E182EBEC812172F31CB55A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.cjs","Hash":"4608FAA8ED3D006312A7A6D7104765B111E32150138C388795327C69C5E79314"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.js","Hash":"66ED8C3CE00B2E9971ED5A17F002937405D8CDFEB399EBE012DB9D2317F42146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.cjs","Hash":"9C369C4AB4F89DF3339DAE388E2BB2EDB7E72A4842B780890DD5CE733AF53A42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.js","Hash":"B7F82CF9F747785BEEEC05CD31D3D7493C52BD3647598924141568F148C07222"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.cjs","Hash":"B328AA16B991681BC0538E1034AF3D61704434F5F10FA2D3509456314CB3C460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.js","Hash":"1C15B81FCCE0CDC59DBCCA18DF5C4ECF4E176FC3FB7668207B9BA54DF43CCE46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.cjs","Hash":"8F91C3DDD94D52EC29708A2EFA4F6D0DFBC4ECD856708ECA843C0BAE031687F1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.js","Hash":"ABC52DB767B9DD938954776728EA7480CDCAB569A5A17664F60E5A2C1D63E60B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.cjs","Hash":"6AF7063F00EDE92BF48760FDE31B1FA61506BE18254E38E2AE6FCF7AAB997D89"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.js","Hash":"93A820F60D571607BF34B69198F5B24617475584C0B22C0F8D160FCDEF096A46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.cjs","Hash":"49F3E5315B019A14CD429729C81CAC5DE6996888AC1D9954219B15757177970E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.js","Hash":"54751D2866171C9C7CE1A72868DEC09EFA54D1B2B67401767594C5B360ACA38A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.cjs","Hash":"6CC82A211A5A72040148CFD929E1EC846FB1EA6C57388C7BF10AAE7F16F4D3A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.js","Hash":"40A019B53BD1684FD4B750DB87021520DD5D710F714010C0A594E5BCF5787478"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.cjs","Hash":"1CA6C89C6D63A2B8D22402F415CF99B153660F3986DD8A573F7F91BA1A28ACCA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.js","Hash":"AE7C49242E70149434C9051DD00209AFBD517D98BA54C13692371A5340B616DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.cjs","Hash":"F987D45D2948B9C1ECC666CBEC7F2470DABBD58A507391820FFD38F70C9DCE0C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.js","Hash":"490CA48F8AAE3AED660758B32856D49A9FC5C7E255DAD220E75ABAEF8C35140B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.cjs","Hash":"C637D45FD8DF36D8AFB549ADEB217085255CDC2FECC8DAC348A50786C73099BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.js","Hash":"448F36996BB0D159489B34AD7D86DF03E520A13E43B1C98EA2FB18D7ED4A3C95"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.cjs","Hash":"CEFEACA1216517FB545069408F4DF6861BE08DF745882360B6EA07F882B87A98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.js","Hash":"8B6E1BC033FDAEFB1ACFC7EDF88C9F53C3A50CC892066EFFDAB306103E994D42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.cjs","Hash":"8F8D44284F22935F9941DC5F242892C22A33CCCE8D6CEC0AF6FD379EAEB3282B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.js","Hash":"9A5C9A3B18B8CCDED28D66033575B22D823DF17A7AFA8BB9A733F31FE071462F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.cjs","Hash":"CE34BFCF9BE95CA74BF5034D45F957F291A5705997067A11D76740E6786438F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.js","Hash":"913CC4962DDF5CB54ED694D04B7008493EF401D3333B26426B32F4890712574E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.cjs","Hash":"CF158CDBCA312AF9F2B879F78B09EBE189FABC272E67DBDE59ACD790DA883DAC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.js","Hash":"445ABFED18C5A9D79143B02C9CF9C171B41FB5DFF8FFC2CB59B7AEF7203E5A7F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.cjs","Hash":"E3343BC4BEC8B59AA1CB5EA270D38D816F2AC41A05CD9F9222A4567BC919A4D4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.js","Hash":"BCA07607A27F518F19877DD9C2235FADA9C73EB56896F0F6E274781FAB71D64E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.cjs","Hash":"0565126E33D30FD26046FD5399FE6293E8827FA846C3A7FF414E4E63ACBFBF0A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.ts","Hash":"6484B25A0DE66353FF65D498318289E1EE89515BD6105C73D64DDDFFF8835699"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.js","Hash":"9391169FFBC72F777A83230B6FFCC3F4CF46AB5945EC540DE9EF4609DCA1F4CC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.cjs","Hash":"B8483F06866654D53B689B0540492E2424CB4A128922781084365FE52ED443AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.js","Hash":"1E59BA41296AEB5B6142A6E5ED84712931E33E54AB0B9AE5D83FAF436FC3D968"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.cjs","Hash":"7D5C4E0FC0703E269FD2C98087187535D96D705BE0F5B53B7B8CB403CF8D5843"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.js","Hash":"D37ED2C93408E0A6B6E1CD290117A6F0E9D7B2C83509CD34B502E1DD94899C87"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.cjs","Hash":"5694B9FD46B14F8645E241714B31B0AD1F06ED63122344906AA07C568E012BD3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.js","Hash":"2CBE07635B03064FFAD0BFCC98D2D570F3264B9CD3E22BBD5C160CD0343F7872"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.cjs","Hash":"3019737524157CEC5925E8D7886DE8BD67AC21F923A1762505064DC93EBED177"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.js","Hash":"15939ADAF263E0869C602D4B34C206178A235B8BEC11C8207CCD3FA50DE3A141"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.cjs","Hash":"8AB657A1E641ACC9F57B886B7B2ED47A96ED9A7677426A3047F14EDEC5041BB8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.js","Hash":"88B33F6527C1A2FAAF159568330CF727C448DC468EAC72142A6FB24F8714AC1E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.cjs","Hash":"1CB0D539C55DD7DEF2507F008879542FAF121A4E2D0EDEF87A8A9698A9A36517"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.js","Hash":"8FC02F2BD4D92F46B24B8D82DA0EE95C962FC80C14DD7DD469500E14DE08D320"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.cjs","Hash":"D538244C13F88F72AA9B540F324590F546CE5649CC4540C9A439CB6B126384C7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.js","Hash":"01D9B119E318D8B9F1A8FA720D06424457429425A61D0730984B750E6A5EDF7D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.cjs","Hash":"EE96B7E28FC2182E1339E99AD95F6080B94645CDC187FE3F5FBB01BF9CD2A589"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.cts","Hash":"54EBE0B8BA6CC79583D3EB3C4953768C8936A7084811F9E52D68518FB8AA0712"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.ts","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.js","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.cjs","Hash":"41171FB2495686F645DCCB177AE5F6462965D073C039EBB3DF7D9B3C990BC6C2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.cts","Hash":"D50434C282F9E0CFE9D728F6E7A12988BFC6DE7BE655F40AD44D6BEE6F9FE9A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.ts","Hash":"DDBF61F8FB60C82085677C1EA3393C534F3885F61FF7EBB4559575A03F82A4CF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.js","Hash":"52D5C50A16FF2A4A6C1615CF6933BE996C2FC20C7A7CC42221AB00A56A1072A4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.cjs","Hash":"FB888413040C7FB36BDA2DA5B9BF7099934C8A08018A4A1DFF7D9AF3DDA3DFFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.cts","Hash":"92FB16AB5734BBA32A01CC9E89FA31CB8E3950FD319B9833461F971AAD6FB46C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.ts","Hash":"8662AB9738E720AA98B8A5879937384AC8B18BD869F638B9BB2331134E79014C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.js","Hash":"DD49D549AE82EF175A20A0E6398770CD4968D3DC713DA67CA3DD3EC94B869458"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.cjs","Hash":"892311C6152CE5335814D29CFF1453A517A44BEF13696E11FB8B030775EF8C11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.cts","Hash":"7193693206753A2F92EBDC425C727E8A24FB41AE95D9110C2831EA6AD95458BC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.ts","Hash":"1F9D305373B472DE09EBE9D1734CF01ED5C1E83FE8DEE737759342CB0FA57FA8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.js","Hash":"AB008C757DB2D32840BDFC270AD433010D8A71EAC5C2DCE9A7509DCEE087CD68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.cjs","Hash":"55796BD10E089338C913B0F62E96C2C8CE05691A780997109B11BEABDBB5EE81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.cts","Hash":"8D48E5AE9380F13706B6791D3D0F8791F1234EF95E272EB9A3984DC34CB26A54"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.ts","Hash":"4AAAB6CF43AE5F4A414F9ED1C7133EAE08663CA7C58D5783662E0F0EEED24AEE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.js","Hash":"161B1B012A5354AD990F4BA6181835D4A186D79055DF35A5004036F83C17F66B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.cjs","Hash":"429B861F1D159FE1FDBB977ED4FBCA5C11641D4DF45D80D453768F8B0E710786"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.cts","Hash":"0F29E474BA3555DD52AD61783DC6277683DD19C36473589D6FE2D29E06D99F5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.ts","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.js","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.cjs","Hash":"9B8F6E3AE34DD9035DC7C4023DED84C655236121C32A66DF3739DC28240EC460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.cts","Hash":"17A9A3FE407D0E6BFC00F7E480E6090EFD455CD1CE4204572543D0492D17A721"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.ts","Hash":"3F2F3B037CD2BA39395AA6628FB616F4642AE8CBAB3B0F9EF786213745538658"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.js","Hash":"24ACF58A401645BAAAB9846987E5387CDF7C9E659E2E0AA3B3B6B8AC5555A5ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.cjs","Hash":"7D8217F1F00486D3EF62F12BF425C09ADA8906A99D47EE19D2361C7CB78D45B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.cts","Hash":"E2F75D2A4398AB938E6ACF260AA309EE3C8E1BECB1E543611D158403A83B0264"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.ts","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.js","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.cjs","Hash":"06FC34C10FB14CB50B09C525822886593FD501D9D9E964DEC8F2DFC67C58F399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.cts","Hash":"E954D72F6CB37823E76F2D38FB3A754AD5F7EE8848911C6503D797C3479CCC8A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.ts","Hash":"47DEEBF947C136A77A88AFB2E1D45B538C1050D12299C2860BD93178EB074A68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.js","Hash":"5614339BBEC6B9BE13ED1809E1215FE44D78E99F5F0EEE848C0BB3B25DC1C9B6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.cjs","Hash":"7C8D8F6E8B841A620BB49DE3D58BD1E97D0E8AACFA1F051747D7AE47B893E857"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.cts","Hash":"067A4A6299BFB7102F10533628B365F3C30C3B6C31ACE63AA986FFAB057990C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.ts","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.js","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\LICENSE","Hash":"03CC9A630489A2544B799548A0E8B134F382FE09FA06DC22B339091B28B8F4A8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\package.json","Hash":"14BD31FDB08C61E75573C0B8360D5CA15D80FC7B2B59BE02F5768A14195C7DA9"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.md","Hash":"35F95EFD74F17E67D7994536EDFE7CC199262E300636E27C0CE9CFF933F8BC13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.v3.md","Hash":"9F9B4F1BBF4F88E865202476B5764D643A033359381D2C1D383E8B95EE9C0C07"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.mts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.ts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js","Hash":"CF39189063FD7FB19F7A102DF82F8AFEAEC64F62569F2A641CB930D2D9209136"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js.map","Hash":"AF64523B5367E535446CAF736C2D0449C2083BA5446823C0D7C1BC6E5F87663A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs","Hash":"844B87D16CAC9C3064C55C9131624B45C4073AF417528A8944DEBDE591AB2C43"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs.map","Hash":"B4D20A64777F32B7E54E4355B9A4A995837B69D234DDDBDFDED68FC13D326F28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.mts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.ts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js","Hash":"64BB2E472ED404426167036115CA64FAFB7751EA8487676FA33FC6A8F9042578"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js.map","Hash":"09D6894315D3EB88A35BFC8465233B102B1E8B511F938C5AB16BBF77691EF188"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs","Hash":"FA4C302ED72ACE7A2D5189204AD156A3BBC24274C1C23ED9573D30874A24A4E6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs.map","Hash":"3839BC5EBCF7EA8D3BF09B18778F9CC24C176BEEBEFEA53817D1A221900B8231"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\favicon.svg","Hash":"61BC9A161DE58248288E6905425D7180F0624C2865007B97D763FDAC12043A66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\icons.svg","Hash":"7CA2D67C9C3AEBF50CDC8709EE8AACF8CDB8CC7EA6325EA94939CAEF5DA1C53D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.css","Hash":"C2571CE7245629994B8ADC84F6C48E1920F047A4E7E29C89A4AEB51EEB1B5433"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.jsx","Hash":"0D444E6C03ED0D789EEF3BD62EA3E608B45ECE7F33D7FB5072520B97504FA4A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\index.css","Hash":"BB7BD2803D47660E0C691A311C99E04126653B6AD77BDD24D6A5151352FCD852"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\main.jsx","Hash":"AE81F1C01F2C8018A1BA5CF73171921C8982D90B049BB6B039EA82F8E1DEC958"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\hero.png","Hash":"881FFBCAAFC212E49ADDAD08846A5B82761355FA20624253AF3477BA33262C5C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\react.svg","Hash":"35EF61ED53B323AE94A16A8EC659B3D0AF3880698791133F23B084085AB1C2E5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\vite.svg","Hash":"2F1F6C6F90A0EF7422CBB4CFAFCD8AD329C507A18AFDC34CC21FA72179B9C54A"}]
    ✓ • 8m 21s

## User

Đọc AGENTS.md và toàn bộ tài liệu trong docs/local/.

Tạo file `docs/local/implementation-plan.md` cho EPIC-03, bao gồm:

- Mục tiêu và phạm vi triển khai.
- Thứ tự triển khai các User Stories.
- Phân chia task theo từng giai đoạn.
- Dependencies giữa các thành phần và Epic.
- Deliverables của từng giai đoạn.
- Test Cases và Acceptance Criteria tương ứng.
- Blockers, Risks và các vấn đề TBD.

Chưa triển khai source code. Không tự quyết định những vấn đề kỹ thuật chưa được nhóm thống nhất.

## Assistant

Tôi sẽ đọc lại `AGENTS.md` và toàn bộ tài liệu trong `docs/local/`, rồi lập kế hoạch EPIC-03 theo các BR/AC hiện hành. Các bước phụ thuộc quyết định chưa thống nhất sẽ ghi rõ điều kiện đầu vào và TBD.

## Activity

    $ Get-Content -LiteralPath AGENTS.md -Encoding UTF8; Get-ChildItem -LiteralPath docs/local -Recurse -File | Select-Object FullName,Length; git status --short
    # Repository Guidelines
    
    ## Vai trò và phạm vi EPIC-03
    
    Làm việc trong vai trò Software Architect, Blockchain Developer và System Analyst cho EPIC-03/BPG-7:
    
    - **BPG-15:** Merchant Dashboard, createInvoice, link hoặc QR, withdraw.
    - **BPG-16:** Checkout, MetaMask, approve khi cần và payInvoice.
    - **BPG-17:** Web3.py Payment API, InvoicePaid listener, xác minh và chống trùng.
    - **BPG-18:** trạng thái, hash/explorer, lỗi và đồng bộ sau refresh.
    
    Chỉ sửa phần phục vụ task được giao. Không sửa thành phần Epic khác khi chưa được cho phép: PaymentGateway thuộc EPIC-01; Token/NFT thuộc EPIC-02; Receipt/IPFS/mã hóa/RBAC thuộc EPIC-04. `backend/` dùng chung không đồng nghĩa toàn bộ backend thuộc EPIC-03. Khi gặp dependency ngoài phạm vi, nêu đầu mối và điểm cần xác nhận.
    
    ## Tài liệu phải đọc trước task
    
    Đọc [EPIC-03](docs/local/requirements/EPIC-03.md) và AC01–AC04 của cả bốn Story: [BPG-15](docs/local/requirements/US09-BPG-15.md), [BPG-16](docs/local/requirements/US10-BPG-16.md), [BPG-17](docs/local/requirements/US11-BPG-17.md), [BPG-18](docs/local/requirements/US12-BPG-18.md).
    
    Đọc [Business Rules](docs/local/business-rules.md), [Architecture](docs/local/architecture/system-architecture.md), [Integration Contracts](docs/local/architecture/integration-contracts.md), [Payment Workflow](docs/local/architecture/payment-workflow.md) và [BPG-31](docs/local/dependencies/BPG-31.md). Đối chiếu dependencies [EPIC-01](docs/local/dependencies/EPIC-01.md), [EPIC-02](docs/local/dependencies/EPIC-02.md), [EPIC-04](docs/local/dependencies/EPIC-04.md), [EPIC-05](docs/local/dependencies/EPIC-05.md), [EPIC-06](docs/local/dependencies/EPIC-06.md).
    
    BR/AC hiện hành là căn cứ; Phase 3 đang Draft, không thay thế nguồn. Không tự thêm yêu cầu, sửa nguồn Phase 1–2 hoặc triển khai **On Hold**. Ghi xung đột và xin làm rõ thay vì tự chọn yêu cầu.
    
    ## Cấu trúc, stack và tích hợp
    
    - `frontend/src/`: scaffold React/Vite; assets tại `src/assets/`, static tại `public/`.
    - `backend/app/main.py`: scaffold FastAPI hiện chỉ có `/health`; dependencies gồm Web3.py/pytest.
    - `contracts/`: scaffold Hardhat/Solidity/TypeScript, test Counter tại `test/` và `contracts/*.t.sol`; xem `contracts/AGENTS.md` nếu được phép sửa.
    
    Có scaffold không chứng minh stack đã được nhóm duyệt hay nghiệp vụ đã chạy. Sepolia/MetaMask/Web3.py có căn cứ yêu cầu; stack đề xuất và phần chưa chốt theo BPG-31 phải giữ **Proposed/TBD**. Không tự đặt ABI, địa chỉ, endpoint, schema, decimals hoặc cơ chế lưu trữ. Tra Q-01–Q-10 trong Integration Contracts; mock phải được ghi rõ, không dùng làm bằng chứng tích hợp thực.
    
    ## BR/AC bắt buộc
    
    Tuân thủ đầy đủ nguồn, đặc biệt:
    
    - Tổng mặt hàng khớp invoice; link/QR đúng invoice; chỉ Merchant sở hữu rút theo điều kiện contract (BPG-15).
    - Checkout đọc trực tiếp blockchain; chỉ invoice tồn tại/Unpaid được trả; approve đúng Gateway, tiền và discount theo contract (BPG-16; EPIC-02 BR01–04).
    - Chỉ công nhận Paid sau xác minh thành công, đúng contract/invoiceId; Event lặp không tạo hành động/Receipt trùng (BPG-17).
    - Tách Unpaid/Paid/Withdrawn khỏi trạng thái tx; báo lỗi rõ, có hash/explorer khi có và refresh không trả lặp (BPG-18).
    - Receipt chỉ nhận payment đã xác minh; IPFS lỗi không đảo payment hoặc chặn withdraw (EPIC-04 BR01–04).
    
    ## Coding, bảo mật và kiểm thử
    
    Theo style lân cận: JavaScript hai spaces, single quotes, không semicolon; Python bốn spaces. Dùng PascalCase cho component, camelCase cho JS, snake_case cho Python. Frontend dùng ESLint; chưa có formatter chung.
    
    Không thu/log/commit private key, seed, token dịch vụ hoặc khóa giải mã. Dùng `.env.example`; `VITE_*` là công khai. Tích hợp xác thực ví/quyền tài liệu theo EPIC-04, không coi CID là quyền truy cập.
    
    Chạy trong module tương ứng: frontend `npm run dev`, `npm run lint`, `npm run build`; backend `python -m uvicorn app.main:app --reload`, `python -m pytest`. Frontend chưa có test script; backend chưa có suite; không tự đặt coverage bắt buộc. Khi thay đổi hành vi, kiểm thử AC liên quan, gồm lỗi ví/mạng/RPC/revert, Event lặp và refresh. Phân biệt kết quả mock với minh chứng Sepolia; báo checks đã chạy và giới hạn. PR tham chiếu Jira, mô tả thay đổi, checks và TBD còn lại.
    
    ?? AGENTS.md
    ?? docs/
    FullName                                                                                                        Length
    --------                                                                                                        ------
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\business-rules.md                       9241
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\integration-contracts.md  14267
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\payment-workflow.md       12377
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\architecture\system-architecture.md     8488
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\BPG-31.md                  4592
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-01.md                 5708
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-02.md                 5058
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-04.md                 5637
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-05.md                 1379
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\dependencies\EPIC-06.md                 1791
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\EPIC-03.md                 5193
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US09-BPG-15.md             1611
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US10-BPG-16.md             1436
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US11-BPG-17.md             1262
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\requirements\US12-BPG-18.md             1345
    
    
    ✓ • 295ms

## Activity

    $ Get-ChildItem -LiteralPath docs/local/requirements -File | ForEach-Object { Write-Output "### $($_.Name)"; Get-Content -LiteralPath $_.FullName -Encoding UTF8 }
    ### EPIC-03.md
    # EPIC-03 | Frontend DApp & Web3 Integration
    
    ## Mục tiêu
    
    Xây dựng Merchant Dashboard và Customer Checkout, kết nối ví và đồng bộ trạng thái thanh toán từ Blockchain.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-09: Merchant Dashboard & Payment Link/QR
    * US-10: Checkout Page & MetaMask
    * US-11: Web3.py Payment API & Event Listener
    * US-12: Transaction Status & Error Handling
    
    ## Hoàn thành khi
    
    Giao diện demo ba nghiệp vụ on-chain createInvoice, payInvoice, withdrawFunds, đọc dữ liệu và hiển thị trạng thái. Ứng dụng chỉ xác nhận Paid sau khi xác minh giao dịch thành công; luồng demo ổn định, bảo vệ dữ liệu nhạy cảm nếu phát sinh.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 2 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Người dùng kết nối và ký giao dịch bằng MetaMask. Không thu thập Private Key hoặc Seed Phrase.
    * **BR02:** Blockchain là nguồn dữ liệu chính. Web3.py đồng bộ trạng thái dựa trên giao dịch đã được xác minh thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-09 / BPG-15 – Merchant Dashboard:** Giao diện kết nối ví, nhập Order ID và danh sách mặt hàng (số lượng, đơn giá), tính tổng tiền, tạo hóa đơn on-chain; hiển thị invoiceId, số tiền/trạng thái, Payment Link hoặc QR dẫn đúng Checkout; chức năng rút tiền cho Merchant có quyền.
    * **US-10 / BPG-16 – Checkout & MetaMask:** Trang Checkout đọc đúng hóa đơn, giá gốc, chiết khấu, số tiền phải trả và trạng thái; kết nối MetaMask, approve khi cần và ký payInvoice; thông báo lỗi rõ ràng. Không thu thập Private Key/Seed Phrase.
    * **US-11 / BPG-17 – Web3.py Payment API & Event Listener:** Source code Payment API đọc hóa đơn/trạng thái từ Sepolia; listener xử lý receipt/log InvoicePaid của đúng contract, xác minh invoiceId và giao dịch thành công; dữ liệu thanh toán đã xác minh cho các module khác; xử lý Event lặp không tạo hành động/biên lai trùng.
    * **US-12 / BPG-18 – Transaction Status & Error Handling:** Giao diện trạng thái hóa đơn Unpaid/Paid/Withdrawn tách khỏi trạng thái giao dịch Pending/thành công/thất bại; Transaction Hash khi có, liên kết explorer, thông báo lỗi và đồng bộ lại khi refresh.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** Luồng UI gọi createInvoice/payInvoice/withdrawFunds theo ABI đã thống nhất; dữ liệu đầu vào tạo hóa đơn gồm Order ID, tổng tiền hợp lệ và ví ký giao dịch. Kết quả được đọc lại từ Blockchain, không tự gán Paid.
    * **Cho EPIC-02 (BPG-6):** Luồng kết nối ví, đọc balance/allowance và trạng thái sở hữu NFT, approve cho đúng PaymentGateway và thanh toán theo số tiền Smart Contract xác định.
    * **Cho EPIC-04 (BPG-8):** Dữ liệu Digital Invoice gồm Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng tiền và tham chiếu invoiceId/Merchant để liên kết CID; luồng truyền tham chiếu hóa đơn và ví cho truy xuất tài liệu. Sau khi xác minh thanh toán, chuyển dữ liệu invoiceId, Merchant, Customer, giá gốc, chiết khấu, số thực trả và Transaction Hash từ Blockchain cho module Receipt; chỉ kích hoạt tạo biên lai khi giao dịch hợp lệ. Phối hợp EPIC-04 về giao diện lịch sử, xem/tải tài liệu và xác thực chữ ký ví.
    * **Cho EPIC-05/06:** DApp chạy được, luồng demo Merchant/Customer, API và minh chứng giao dịch/trạng thái/lỗi.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước API contract (request, response, lỗi và cấu trúc dữ liệu thanh toán đã xác minh), schema Digital Invoice và quy ước tích hợp listener/Receipt theo BPG-31. Có thể phát triển UI bằng mock ABI/API rồi thay bằng ABI, địa chỉ và API thực khi EPIC-01/02/04 bàn giao. Tên endpoint và schema chi tiết do nhóm thống nhất, không phải AC mới. EPIC-03 phụ trách xác minh/dữ liệu thanh toán; EPIC-04 phụ trách tạo, bảo vệ và truy xuất tài liệu.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-15: Search, filter, pagination, tải QR PNG, dashboard thống kê nâng cao.
    * BPG-16: Tối ưu Checkout và trải nghiệm nâng cao.
    * BPG-17: Bắt buộc đúng 2 confirmations, checkpoint/backfill và xử lý reorg nâng cao.
    * BPG-18: Lịch sử giao dịch chi tiết, hiển thị phí gas, xử lý giao dịch dropped/replaced nâng cao.
    
    ### US09-BPG-15.md
    # [US-09] Merchant Dashboard & Payment Link/QR – Trang người bán
    
    ## 1. User Story
    
    Là Merchant, tôi muốn quản lý hóa đơn, tạo QR hoặc đường dẫn thanh toán để gửi cho Customer.
    
    ## 2. Mô tả chức năng
    
    Xây dựng Merchant Dashboard hiển thị hóa đơn và trạng thái; Merchant nhập mã đơn hàng và danh sách mặt hàng để tính tổng tiền, tạo hóa đơn bằng createInvoice() và chia sẻ link/QR dẫn đến đúng invoiceId. Chức năng rút tiền chỉ dành cho Merchant sở hữu hóa đơn đã Paid và chưa rút.
    
    ## 3. Flow
    
    1. Merchant kết nối ví và mở Dashboard.
    2. Nhập mã đơn hàng, mặt hàng, số lượng và đơn giá; kiểm tra tổng giá trị mặt hàng khớp số tiền hóa đơn rồi ký giao dịch tạo hóa đơn.
    3. Sau giao dịch thành công, Dashboard hiển thị invoiceId, trạng thái Unpaid, link hoặc mã QR tương ứng.
    4. Merchant xem hóa đơn của mình và rút tiền nếu đủ điều kiện theo BR của EPIC-01.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Merchant tạo được hóa đơn qua Dashboard và gửi giao dịch on-chain; tổng giá trị các mặt hàng (số lượng × đơn giá) phải khớp số tiền hóa đơn.
    * **AC02:** Link/QR chứa đúng tham chiếu hóa đơn và mở được Checkout tương ứng.
    * **AC03:** Dashboard đọc, hiển thị chính xác trạng thái và số tiền từ contract.
    * **AC04:** Chỉ ví Merchant hợp lệ được thực hiện rút tiền qua UI; sai quyền được xử lý rõ ràng.
    
    ### US10-BPG-16.md
    # [US-10] Checkout Page & MetaMask – Trang thanh toán
    
    ## 1. User Story
    
    Là Customer, tôi muốn mở trang Checkout, xem hóa đơn và ký thanh toán qua MetaMask để trả tiền cho Merchant.
    
    ## 2. Mô tả chức năng
    
    Trang Checkout hiển thị mã đơn, Merchant, số tiền, giảm giá nếu có và trạng thái hóa đơn. Kết nối MetaMask để thực hiện approve (ERC-20) và payInvoice.
    
    ## 3. Flow
    
    1. Customer mở link/QR hóa đơn.
    2. Trang tải thông tin hóa đơn từ contract và kiểm tra trạng thái; chỉ hóa đơn tồn tại, Unpaid được thanh toán.
    3. Customer kết nối MetaMask, xem số tiền phải trả sau chiết khấu theo Smart Contract và cấp quyền MyUSD nếu allowance chưa đủ.
    4. Customer nhấn Pay Now và ký giao dịch.
    5. Trang theo dõi kết quả; chỉ xác nhận Paid khi giao dịch thành công.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Checkout đọc được dữ liệu hóa đơn trực tiếp từ blockchain.
    * **AC02:** Chỉ cho phép thanh toán hóa đơn tồn tại và có trạng thái Unpaid; hiển thị đúng số tiền phải trả sau chiết khấu theo Smart Contract.
    * **AC03:** MetaMask xác nhận giao dịch, frontend không thu thập private key hoặc seed phrase.
    * **AC04:** Nếu từ chối ký, sai mạng hoặc không đủ số dư, trang báo lỗi rõ ràng mà không đánh dấu Paid.
    
    ### US11-BPG-17.md
    # [US-11] Web3.py Payment API & Event Listener – API và sự kiện
    
    ## 1. User Story
    
    Là Developer, tôi muốn Web3.py kết nối PaymentGateway và theo dõi InvoicePaid để đồng bộ kết quả on-chain với ứng dụng.
    
    ## 2. Mô tả chức năng
    
    Xây dựng API đọc thông tin hóa đơn/trạng thái và Event Listener đọc transaction receipt hoặc logs của Smart Contract. Backend chỉ đánh dấu thanh toán sau khi xác nhận giao dịch thành công.
    
    ## 3. Flow
    
    1. Frontend yêu cầu dữ liệu hóa đơn từ Payment API.
    2. Web3.py đọc contract qua Ethereum RPC.
    3. Sau khi Customer gửi giao dịch, listener lấy receipt/log InvoicePaid.
    4. Backend kiểm tra đúng contract, invoiceId và giao dịch thành công.
    5. API trả trạng thái để Dashboard/Checkout cập nhật.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** API đọc được thông tin hóa đơn và trạng thái từ blockchain.
    * **AC02:** Listener nhận, phân tích đúng Event InvoicePaid của contract đã triển khai.
    * **AC03:** Không ghi nhận Paid đối với giao dịch pending, failed hoặc không thuộc contract.
    * **AC04:** Xử lý lại một Event không tạo biên lai/hành động trùng (idempotency).
    
    ### US12-BPG-18.md
    # [US-12] Transaction Status & Error Handling – Trạng thái giao dịch
    
    ## 1. User Story
    
    Là người dùng, tôi muốn thấy trạng thái và lỗi giao dịch rõ ràng để biết hóa đơn đã thanh toán thành công hay chưa.
    
    ## 2. Mô tả chức năng
    
    Frontend hiển thị riêng trạng thái hóa đơn (Unpaid, Paid, Withdrawn) và trạng thái giao dịch (Pending, thành công, thất bại/từ chối). Dữ liệu đồng bộ từ contract/Web3.py, hiển thị Transaction Hash khi có và cho phép tra cứu lại.
    
    ## 3. Flow
    
    1. Người dùng gửi yêu cầu tạo/thanh toán/rút tiền.
    2. Giao diện hiển thị Pending khi chờ xác nhận.
    3. Listener hoặc truy vấn receipt xác minh kết quả giao dịch và đọc trạng thái hóa đơn từ Blockchain; Pending không đồng nghĩa Paid.
    4. Người dùng xem thông báo thành công/thất bại và liên kết explorer.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Trạng thái hiển thị không đánh đồng Pending với Paid.
    * **AC02:** Giao dịch thành công có Transaction Hash và trạng thái khớp blockchain.
    * **AC03:** Các lỗi revert, từ chối ví, sai mạng và RPC được thông báo dễ hiểu.
    * **AC04:** Refresh trang vẫn lấy lại trạng thái on-chain đúng, không thanh toán lặp.
    
    ✓ • 289ms

## Activity

    $ Get-Content -LiteralPath docs/local/business-rules.md,docs/local/architecture/system-architecture.md -Encoding UTF8
    # Phase 3 — Business Rules của EPIC-03
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-BR / Tổng hợp quy tắc hiện hành |
    | Phiên bản / trạng thái | 0.1 / Draft, chờ review BPG-31 |
    | Ngày / owner | 2026-11-29 / Vai trò phân tích EPIC-03; người phụ trách TBD |
    | Upstream | Snapshot 11 file Phase 1–2 trong hai thư mục nguồn; nguồn không ghi version |
    | Change log | 0.1: tổng hợp BR/AC, phạm vi và truy vết; không tạo BR/AC mới |
    
    ## 1. Căn cứ và cách đọc
    
    **Confirmed** = được tài liệu nguồn nêu rõ, không có nghĩa đã triển khai hoặc đã kiểm thử. **Proposed** = phương án kỹ thuật chưa được nhóm chấp thuận. **TBD** = chưa có quyết định/interface đủ chi tiết. Các BR/AC dưới đây giữ nguyên ID theo từng Epic/Story, không đánh số lại.
    
    Đã đọc toàn bộ nguồn:
    
    - [EPIC-03 / BPG-7](requirements/EPIC-03.md); [US-09 / BPG-15](requirements/US09-BPG-15.md); [US-10 / BPG-16](requirements/US10-BPG-16.md); [US-11 / BPG-17](requirements/US11-BPG-17.md); [US-12 / BPG-18](requirements/US12-BPG-18.md).
    - [EPIC-01 / BPG-1](dependencies/EPIC-01.md); [EPIC-02 / BPG-6](dependencies/EPIC-02.md); [EPIC-04 / BPG-8](dependencies/EPIC-04.md); [EPIC-05 / BPG-9](dependencies/EPIC-05.md); [EPIC-06 / BPG-10](dependencies/EPIC-06.md); [BPG-31](dependencies/BPG-31.md).
    
    Jira ID lấy từ nguồn, không suy diễn URL Jira. Các file Word/Excel và Story ngoài EPIC-03 chỉ được nguồn nhắc tới, không được cung cấp trong hai thư mục; không xác nhận trực tiếp nội dung của chúng.
    
    ## 2. Quy tắc EPIC-03 và truy vết AC — Confirmed
    
    | Nguồn | Quy tắc / hành vi theo nguồn | Tác động thiết kế |
    |---|---|---|
    | EPIC-03 BR01; BPG-16 AC03 | MetaMask kết nối và ký; không thu Private Key/Seed Phrase | UI yêu cầu ví ký, không nhận secret |
    | EPIC-03 BR02; BPG-17 AC01–03 | Blockchain là nguồn chính; Web3.py chỉ đồng bộ Paid sau xác minh giao dịch thành công, đúng contract/invoiceId | Không xác nhận bằng thao tác UI hoặc tx hash đơn lẻ |
    | BPG-15 AC01 | Merchant nhập Order ID, mặt hàng, số lượng, đơn giá; tổng số lượng × đơn giá khớp số tiền hóa đơn | Kiểm tra tổng trước createInvoice; quy ước biểu diễn tiền còn TBD |
    | BPG-15 AC02–03 | Link hoặc QR dẫn đúng Checkout; số tiền/trạng thái đọc từ contract | Không bắt buộc đồng thời cả link và QR |
    | BPG-15 AC04 | Chỉ ví Merchant hợp lệ rút tiền; sai quyền báo rõ | UI phản ánh quyền, contract vẫn thực thi quyền |
    | BPG-16 AC01–02 | Checkout đọc trực tiếp blockchain; chỉ hóa đơn tồn tại, Unpaid được thanh toán; số phải trả theo contract | Không lấy giá hiển thị làm quyết định thu tiền |
    | BPG-16 AC04; BPG-18 AC03 | Từ chối ký, sai mạng, thiếu số dư, revert, RPC lỗi phải có thông báo rõ; không tự gán Paid | Lỗi giao dịch tách khỏi trạng thái hóa đơn |
    | BPG-17 AC04 | Xử lý lại cùng Event không tạo biên lai/hành động trùng | Phối hợp chống trùng với EPIC-04 |
    | BPG-18 AC01–02 | Unpaid/Paid/Withdrawn tách khỏi Pending/thành công/thất bại hoặc từ chối; hash khi có và explorer | Approve thành công không đồng nghĩa invoice Paid |
    | BPG-18 AC04 | Refresh lấy lại trạng thái on-chain đúng, không thanh toán lặp | Đọc lại thay vì khôi phục Paid từ dữ liệu UI |
    
    ## 3. Quy tắc và ràng buộc liên Epic — Confirmed
    
    | Nguồn | Ràng buộc áp dụng cho EPIC-03 |
    |---|---|
    | EPIC-01 BR01–02; BPG-2/BPG-5 | Sepolia; invoiceId duy nhất; Order ID không trùng trong cùng Merchant; tiền >0; Merchant bất biến |
    | EPIC-01 BR03; BPG-2–4 | Unpaid → Paid → Withdrawn; không sửa/xóa/hủy hoặc thanh toán trùng |
    | EPIC-01 BR04–05; BPG-4 | Phí dịch vụ 0%; người gửi trả gas ETH; Merchant sở hữu rút toàn bộ MyUSD thực thu một lần sau Paid |
    | EPIC-02 BR01; BPG-11/12 | MyUSD ERC-20 thử nghiệm; balance/allowance đủ; approve đúng PaymentGateway; transferFrom chỉ lấy đúng tiền phải trả, không thu allowance dư |
    | EPIC-02 BR02/04; BPG-14 | NFT hợp lệ có trước thanh toán giảm 10%, không cộng dồn; contract quyết định tiền; Round Half Up tới hai chữ số thập phân |
    | EPIC-02 BR03; BPG-13 | Mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD được mint một NFT; bằng/dưới 100 hoặc thất bại không mint |
    | EPIC-04 BR01–02; BPG-19–21 | Invoice/Profile/Receipt mapping CID đúng; một biên lai chính thức mỗi hóa đơn Paid; IPFS lỗi không đổi kết quả thanh toán, không chặn Paid/Withdrawn |
    | EPIC-04 BR03–04; BPG-22 | Mã hóa dữ liệu nhạy cảm trước IPFS, Receipt PDF được mã hóa; không công khai khóa; quyền theo ví/vai trò/quan hệ tài nguyên, xác minh chữ ký và chống phát lại |
    | BPG-31; EPIC-04 output cho EPIC-03 | Checkout được đọc thông tin công khai cần thiết trước thanh toán; tài liệu riêng tư phải qua kiểm quyền |
    | EPIC-05, US-17–20 / BPG-23–26 | Cung cấp luồng và bằng chứng để kiểm thử BR/AC, tích cực/tiêu cực, E2E và tích hợp; không suy diễn AC chi tiết chưa có |
    | EPIC-06 BR01–02, US-21–24 / BPG-27–30 | Cung cấp minh chứng thực tế cho báo cáo/demo; định dạng Word/slide thuộc EPIC-06, không biến thành yêu cầu UI |
    
    ## 4. Phạm vi MVP và ngoài phạm vi
    
    **MVP EPIC-03 (Confirmed):** Dashboard createInvoice, link hoặc QR, đọc trạng thái và withdraw; Checkout MetaMask, đọc tiền/discount/balance/allowance/NFT và approve khi cần, payInvoice; Web3.py Payment API + InvoicePaid listener xác minh/chống trùng; hiển thị trạng thái/lỗi/hash/explorer, refresh. Tích hợp giao nhận Invoice JSON, dữ liệu thanh toán đã xác minh, lịch sử tài liệu và xem/tải theo quyền với EPIC-04 (EPIC-03 output A–C; BPG-15–22).
    
    Receipt PDF, IPFS, mã hóa, RBAC và mint/discount on-chain là dependency MVP do Epic chủ quản thực hiện, không chuyển sang EPIC-03. Lịch sử hóa đơn Customer phục vụ truy xuất tài liệu (BPG-21) vẫn cần tích hợp; không đồng nhất với lịch sử giao dịch chi tiết đang On Hold của BPG-18.
    
    **Ngoài MVP / On Hold theo nguồn:** tìm kiếm/lọc/phân trang, tải QR PNG, thống kê nâng cao (BPG-15); tối ưu Checkout nâng cao (BPG-16); bắt buộc đúng 2 confirmations, checkpoint/backfill/reorg nâng cao (BPG-17); lịch sử giao dịch chi tiết, phí gas trên UI, dropped/replaced nâng cao (BPG-18). Không áp đặt giới hạn Order ID/số tiền/độ chính xác đang hoãn, cấm Merchant tự trả, rút từng phần/hàng loạt, refund/tranh chấp/escrow, mainnet/fiat/tiền thật (EPIC-01). Không thêm faucet/burn, soulbound/marketplace, ưu đãi tùy chỉnh (EPIC-02). Không bắt buộc retry IPFS đúng 3 lần, Receipt status chi tiết, TTL nonce/session cố định, xoay khóa nâng cao (EPIC-04). Không thêm số lượng test/diễn tập, CI/CD nâng cao, số sơ đồ/slide hoặc chuẩn định dạng đang hoãn (EPIC-05/06).
    
    ## 5. Đối chiếu Phase 3
    
    | Kiểm tra | Kết quả / giới hạn |
    |---|---|
    | BPG-15 AC01–04 | PASS về truy vết thiết kế: §2; [kiến trúc](architecture/system-architecture.md) §3; [workflow](architecture/payment-workflow.md) §2/4 |
    | BPG-16 AC01–04 | PASS về truy vết thiết kế: §2; workflow §3/6 |
    | BPG-17 AC01–04 | PASS về truy vết thiết kế: §2; [integration](architecture/integration-contracts.md) §2–6; workflow §3/5 |
    | BPG-18 AC01–04 | PASS về truy vết thiết kế: §2; workflow §6 |
    | Ranh giới, tiền, trạng thái, IPFS giữa 4 file | PASS về đối chiếu nội dung: cùng nguồn on-chain, cùng owner và không lấy IPFS làm điều kiện Paid |
    | ABI/API/schema/quyền triển khai cụ thể | BLOCKED: thiếu bàn giao; danh sách Q-01–Q-10 tại integration §7 |
    | Xác minh implementation, testnet, toàn bộ 100 AC | N/A cho implementation; BLOCKED cho 100 AC: chỉ có 16 AC Story EPIC-03 trong bộ nguồn |
    
    Không phát hiện BR/AC hiện hành mâu thuẫn trực tiếp trong 11 file. Có điểm cần làm rõ: Checkout đọc trực tiếp so với qua API; phân chia chống trùng listener/Receipt; lịch sử tài liệu so với lịch sử giao dịch On Hold. Phân tích và phương án ở Q-05/06/09, chưa coi là quyết định nhóm. BPG-31 nhắc 17 BR/100 AC nhưng bộ nguồn này chỉ có 17 BR đánh số ở Epic và 16 AC của bốn Story; không thể chứng nhận toàn bộ AC liên Epic.
    
    Trạng thái bàn giao là **Draft có truy vết**, chưa đủ căn cứ xác nhận BPG-31 DoD01/03/04 hoặc nghiệm thu chức năng. Không sửa nguồn, không lập Implementation Plan.
    # Phase 3 — System Architecture
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-ARCH / Kiến trúc EPIC-03 và ranh giới tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò kiến trúc EPIC-03; cá nhân TBD |
    | Nguồn / upstream | Toàn bộ 11 file được liệt kê tại [business-rules](../business-rules.md) §1; nguồn không ghi version |
    | Change log | 0.1: kiến trúc logic và dependencies theo BR/AC hiện hành |
    
    Confirmed/Proposed/TBD theo [quy ước](../business-rules.md#1-căn-cứ-và-cách-đọc). Đây là thiết kế theo nguồn, chưa xác minh hệ thống đang chạy hoặc deployment.
    
    ## 1. Tech Stack
    
    | Thành phần | Confirmed theo nguồn | Proposed trong BPG-31 | Chưa thống nhất / TBD |
    |---|---|---|---|
    | Network / contract | Ethereum Sepolia; PaymentGateway bằng Solidity (EPIC-01 mục tiêu); MyUSD ERC-20, Loyalty ERC-721 (EPIC-02) | Hardhat, OpenZeppelin | Version, build/deployment tooling, ABI, addresses |
    | Frontend / ví | DApp Dashboard/Checkout; MetaMask ký (EPIC-03 BR01) | React, Vite, ethers.js | Nhóm chấp thuận, versions, URL và cấu hình |
    | Payment backend | Web3.py, Python theo công nghệ Web3.py của BPG-17 | FastAPI | Framework API, versions, RPC provider/URL, hosting |
    | Documents / IPFS | IPFS, Invoice JSON, Receipt PDF, mã hóa và RBAC (EPIC-04) | Pinata, AES-256-GCM | PDF tooling, pinning/gateway, khóa và mapping storage |
    | Token config | MyUSD thử nghiệm; Round Half Up 2 chữ số (EPIC-02) | 18 decimals; supply 10 triệu; cấp 10.000 MYUSD/ví | Token decimals/supply/cấp thử nghiệm thực tế |
    
    Không suy diễn decimals của token bằng độ chính xác làm tròn giá. Solidity được nêu trong EPIC-01; toàn bộ gói stack BPG-31 vẫn chưa có bằng chứng bốn thành viên chấp thuận (DoD01). Không chọn thêm database, queue hoặc cơ chế hosting.
    
    ## 2. Kiến trúc logic
    
    Sơ đồ thể hiện trách nhiệm **Confirmed** theo EPIC-01–04/BPG-31, không thể hiện stack hay deployment đã được phê duyệt. Giao thức nội bộ/API chi tiết còn TBD.
    
    ```mermaid
    flowchart LR
      M[Merchant] --> UI
      C[Customer] --> UI
      subgraph E3[EPIC-03 - BPG-7]
        UI[Dashboard / Checkout]
        API[Web3.py Payment API]
        L[InvoicePaid Listener / verifier]
      end
      W[MetaMask]
      R[Sepolia RPC - provider TBD]
      subgraph CH[Sepolia]
        P[PaymentGateway - EPIC-01]
        T[MyUSD ERC-20 - EPIC-02]
        N[Loyalty NFT - EPIC-02]
      end
      subgraph E4[EPIC-04 - BPG-8]
        D[Document Interface / RBAC / encryption]
        PDF[Receipt PDF]
        MAP[CID mapping - storage TBD]
        I[IPFS]
      end
      UI -->|yeu cau ky| W
      W -->|gui giao dich qua provider| R
      UI -->|doc truc tiep - BPG-16 AC01| R
      UI -->|doc invoice / trang thai| API
      API -->|doc on-chain| R
      L -->|receipt / logs| R
      R --> P
      P -->|transferFrom| T
      P -->|kiem tra NFT / mint| N
      UI -->|Invoice / Profile / xem tai theo quyen| D
      L -->|payment da xac minh| PDF
      PDF --> D
      D --> MAP
      D -->|upload / retrieve| I
    ```
    
    UI có đường đọc trực tiếp theo BPG-16 AC01 và Payment API theo BPG-17 AC01. Cách điều phối hai đường là **Proposed** ở Q-05, không tự loại bỏ một AC. Blockchain là nguồn chính ở cả hai đường.
    
    ## 3. Vai trò và ranh giới
    
    | Thành phần / owner | Trách nhiệm Confirmed | Ranh giới |
    |---|---|---|
    | Dashboard, Checkout / EPIC-03 | Nhập/tính tổng mặt hàng, link/QR, wallet, approve/pay/withdraw, trạng thái/lỗi, tích hợp tài liệu; BPG-15/16/18 | Không tự quyết định discount, Paid hoặc quyền tài liệu |
    | MetaMask / ví người dùng | Ký giao dịch; ký chứng minh quyền ví khi truy xuất tài liệu; EPIC-03 BR01, BPG-22 | EPIC-03 không thu khóa/seed; ký thông điệp không đồng nghĩa thanh toán |
    | PaymentGateway / EPIC-01 | Vòng đời hóa đơn, quyền rút, thu đúng tiền, trả dữ liệu và InvoicePaid; BPG-2–5 | Contract thực thi invariant; UI chỉ phản ánh |
    | MyUSD, Loyalty / EPIC-02 phối hợp EPIC-01 | Balance/allowance, transferFrom, ưu đãi và mint; BPG-11–14 | Frontend đọc/approve, không mint hoặc tự tính số thu thay contract |
    | Payment API, verifier/listener / EPIC-03 | Đọc blockchain, xác minh đúng contract/invoiceId/thành công, dữ liệu payment đã xác minh và chống trùng; BPG-17 | Không sở hữu module tạo PDF, khóa mã hóa hoặc CID mapping |
    | Document Interface / EPIC-04 | Invoice/Profile upload, Receipt, CID, lịch sử Customer, kiểm quyền, ký ví/chống replay, mã hóa/giải mã; BPG-19–22 | CID không chứng minh quyền; không quyết định Paid |
    | EPIC-05 / BPG-9 | Kiểm thử tích hợp, bảo mật và bằng chứng BPG-23–26 | Không thay đổi BR/AC để đáp ứng thiết kế |
    | EPIC-06 / BPG-10 | Báo cáo, slide, demo và minh chứng BPG-27–30 | BPG-31 là thiết kế đầu dự án, không thay báo cáo US-21 |
    
    ## 4. Dependencies và trust boundaries
    
    | Quan hệ | Đầu vào cần bàn giao | Ảnh hưởng khi thiếu |
    |---|---|---|
    | EPIC-01 → 03 | ABI/address, invoice/status/read-price interface, InvoicePaid; BPG-2–5 | Chưa tích hợp contract thực |
    | EPIC-02 → 01/03 | Token/NFT ABI/address, decimals, quy ước tiền/NFT; BPG-11–14 | Chưa bảo đảm approve/giá hiển thị khớp chain |
    | EPIC-03 → 04 | Invoice data và payment đã xác minh; BPG-15/17 | Chưa tạo/link tài liệu và Receipt đúng |
    | EPIC-04 → 03 | Document API/schema, ma trận quyền, ký ví/CID; BPG-19–22 | Chưa tích hợp xem/tải/lịch sử tài liệu |
    | EPIC-03 → 05/06 | DApp/API và bằng chứng hash/trạng thái/lỗi | Chưa kiểm thử/demo thực tế |
    | BPG-31 / BPG-32 → các Epic | Đồng thuận stack/interface; môi trường BPG-32 chưa có tài liệu | Chưa chốt topology, RPC, URLs hoặc chạy thực |
    
    Browser và request là đầu vào chưa xác minh. Contract chịu trách nhiệm quyền tiền; Web3.py kiểm tra bằng chứng on-chain trước phát dữ liệu payment; Document module kiểm tra ví và quan hệ tài nguyên trước trả plaintext. RPC lỗi là chưa đọc được bằng chứng, không phải chứng cứ giao dịch thất bại. Các ranh giới này diễn giải EPIC-03 BR01–02, BPG-17 AC03 và EPIC-04 BR03–04, không bổ sung chính sách nghiệp vụ.
    
    ## 5. Chất lượng, vận hành và quyết định còn mở
    
    | Yêu cầu nguồn | Thành phần đáp ứng trong thiết kế | Giới hạn |
    |---|---|---|
    | BPG-17 AC03–04 | Verifier đúng contract/invoiceId/thành công; listener phối hợp Receipt chống trùng | Khóa chống trùng, lưu bền, retry chưa chốt Q-06 |
    | BPG-18 AC01–04 | UI tách trạng thái, hash/explorer, đọc lại khi refresh | Chưa chốt lỗi wire/API hoặc tx lookup Q-04/07 |
    | BPG-22 | Document RBAC, mã hóa và ký ví/chống replay | Ma trận quyền, challenge/session/khóa TBD Q-08 |
    | EPIC-04 BR02 | Tách kết quả payment khỏi upload IPFS | Cơ chế khôi phục lỗi tài liệu TBD, không bắt buộc retry 3 lần |
    | EPIC-05 mục hoàn thành | Bằng chứng testnet và demo mục tiêu 0 lỗi, rubric tối đa 1 | Đây không phải SLA production; không có NFR throughput/latency/SLA trong nguồn |
    
    **Proposed — phương án cần review:** giữ đường đọc trực tiếp Checkout và dùng Payment API cho kết quả đã xác minh (Q-05); phối hợp định danh xử lý payment/Receipt giữa EPIC-03/04 (Q-06). Lý do, lựa chọn cần nhóm quyết định và tác động nằm tại [integration §7](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa có quyết định kỹ thuật được chấp thuận để ghi nhận như ADR accepted.
    
    Deployment chỉ xác nhận network Sepolia theo yêu cầu. Frontend/API hosting, process listener, môi trường, secrets RPC và nơi lưu mapping đều TBD theo BPG-31/32. Không có bằng chứng service đang deployed. Đối chiếu nội dung kiến trúc với BR/AC: PASS trong phạm vi thiết kế; sẵn sàng tích hợp/triển khai: BLOCKED bởi Q-01–Q-08. Xem kết quả tổng hợp tại [business-rules §5](../business-rules.md#5-đối-chiếu-phase-3).
    ✓ • 336ms

## Activity

    $ Get-Content -LiteralPath docs/local/architecture/integration-contracts.md,docs/local/architecture/payment-workflow.md -Encoding UTF8
    # Phase 3 — Integration Contracts
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-INT / Hợp đồng tích hợp ở mức ngữ nghĩa |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Đầu mối tích hợp EPIC-01–04 theo BPG-31; cá nhân TBD |
    | Nguồn / upstream | [Danh mục 11 nguồn](../business-rules.md#1-căn-cứ-và-cách-đọc), snapshot không ghi version |
    | Change log | 0.1: inventory interface, dữ liệu và khoảng trống; chưa chốt wire contract |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). BPG-31 DoD03 yêu cầu giao diện đủ để phát triển độc lập; tài liệu hiện chỉ xác nhận ngữ nghĩa có căn cứ. Không có ABI, OpenAPI hoặc JSON Schema được nhóm duyệt trong nguồn.
    
    ## 1. Network, RPC và artifacts
    
    | Hạng mục | Trạng thái / trách nhiệm |
    |---|---|
    | Network | Confirmed: Ethereum Sepolia (EPIC-01 BR01); giá trị chain ID cấu hình và explorer base URL chưa được nguồn bàn giao, TBD |
    | RPC | Confirmed: Web3.py đọc qua Ethereum RPC (BPG-17); URL/provider/transport/credentials/quota TBD, BPG-31/32 |
    | PaymentGateway | ABI + Contract Address + phiên bản deployment TBD; EPIC-01, BPG-5 |
    | MyUSD / Loyalty NFT | ABI + Contract Address + decimals/thông số thực tế TBD; EPIC-02, BPG-11/13 |
    | Interface versioning | Version ABI/API/schema, vị trí artifact, người duyệt và cách cập nhật TBD; BPG-31 DoD04 |
    
    Không có địa chỉ/endpoint giả dùng như artifact thật. Các thông số 18 decimals, 10 triệu token, 10.000 MYUSD/ví, Pinata/AES-256-GCM chỉ là Proposed trong BPG-31.
    
    ## 2. Input/Output giữa Epic — Confirmed về nội dung
    
    | Producer → consumer | Input / output nghiệp vụ | Jira / nguồn |
    |---|---|---|
    | 03 → 01 | Ý định tạo: Order ID, tổng tiền hợp lệ, ví Merchant ký; pay: tham chiếu invoice và ví Customer; withdraw: invoice và ví Merchant | EPIC-03 output B; BPG-2–4/15–16. Đây không phải danh sách ABI parameters |
    | 01 → 03 | invoiceId, Order ID, Merchant, giá gốc, trạng thái; số phải trả, kết quả payment/withdraw; ABI/address/Event | EPIC-01 output A/B; BPG-2–5 |
    | 02 → 03 | ABI/address token/NFT, balance/allowance/NFT ownership, tiền do contract quyết định, NFT nhận được | EPIC-02 output B; BPG-11–14 |
    | 03 → 02/01 | Customer approve đúng PaymentGateway khi allowance thiếu; pay theo giá contract | BPG-12/16; không gọi transferFrom từ UI thay Gateway |
    | 03 → 04 | Order ID, items/số lượng/đơn giá/tổng; invoiceId/Merchant để mapping; payment đã xác minh gồm invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, tx hash | EPIC-03 output B; BPG-19/20 |
    | 04 → 03 | CID/tham chiếu, dữ liệu công khai được phép, trạng thái có/không Receipt, tài liệu theo quyền, lịch sử Customer và lỗi | EPIC-04 output B; BPG-19–22 |
    | 03 → 05/06 | DApp/API, luồng demo, dữ liệu và minh chứng tx/trạng thái/lỗi, không secret | EPIC-03 output B; EPIC-05/06 |
    
    ## 3. Smart Contract Functions và Events
    
    | Interface được nguồn xác nhận | Input/output ngữ nghĩa | ABI và điểm TBD |
    |---|---|---|
    | createInvoice() | Tạo invoice theo Order ID/tổng tiền/ví Merchant; đọc lại invoiceId, Unpaid | Tham số, kiểu, return, cách lấy ID qua dữ liệu hoặc Event; BPG-2/15 |
    | payInvoice() | Thanh toán invoice tồn tại Unpaid bằng MyUSD; kết quả Paid, Customer, thực thu, hash và InvoicePaid | Tham số/return/revert; tích hợp discount/mint; BPG-3/12–14/16 |
    | withdrawFunds() | Merchant sở hữu rút toàn bộ thực thu một lần sau Paid; đọc Withdrawn, còn rút 0 | Tham số/return/revert; Event tên cụ thể không bắt buộc; BPG-4/15 |
    | Đọc invoice và số phải trả | invoiceId; giá gốc, Merchant/Order ID/trạng thái; giá theo Customer/NFT | Tên hàm, kiểu ID, enum encoding, quote theo ví, Customer/discount thực tế lấy ở đâu; BPG-5/14/16 |
    | ERC-20 balanceOf, allowance, approve, transferFrom | Đọc token/owner/spender; UI approve PaymentGateway; Gateway thu đúng tiền | ABI/types/units, giá trị approve nhóm thống nhất; BPG-11/12 |
    | Kiểm tra NFT và mint | Đọc sở hữu hợp lệ, mint theo thực trả >100 | Interface cụ thể, mint/ownership, cách lấy tokenId; BPG-13/14; không thêm tên hàm bắt buộc |
    | InvoicePaid | Bằng chứng payment đúng contract/invoiceId kèm receipt thành công | Signature, indexed fields, kiểu trường/topics và version TBD; BPG-3/17 |
    
    Các tên có dấu () mô tả nghiệp vụ theo nguồn, không khẳng định hàm không tham số. Không bắt buộc thêm InvoiceCreated/Withdrawn Event. Trường Receipt không có trong InvoicePaid phải đọc từ on-chain tương ứng (EPIC-01 output B); vị trí và cách giữ dữ liệu lịch sử cần chốt Q-03.
    
    ## 4. API Request/Response
    
    Các dòng sau là **Confirmed về nhu cầu dữ liệu**, không phải endpoint/schema wire đã chốt. Method/path, status HTTP, tên field, kiểu/required/null, pagination và lỗi code chưa có trong nguồn. Không thêm pagination vào MVP.
    
    | Giao tiếp | Request ngữ nghĩa | Response ngữ nghĩa / lỗi nguồn |
    |---|---|---|
    | UI → Payment API: đọc invoice | Tham chiếu invoice; ngữ cảnh Customer nếu đọc giá theo NFT | Dữ liệu invoice/trạng thái từ chain, giá phải trả theo contract; không tồn tại/RPC lỗi (BPG-16–18) |
    | UI → Payment API: theo dõi kết quả | Tx hash khi đã có và tham chiếu invoice; cách gửi/query TBD | Pending hoặc kết quả xác minh, invoice state và hash; failed/wrong contract/invoice không được Paid (BPG-17/18) |
    | UI → Document module: Invoice/Profile upload | Dữ liệu Invoice/Profile, ví và bằng chứng quyền theo giao thức TBD | CID/tham chiếu mapping đúng hoặc lỗi upload/permission (BPG-19/22) |
    | Payment verifier → Receipt module | Payment đã xác minh tại §5 | Kết quả có/không Receipt và tham chiếu/CID hoặc lỗi; cơ chế gọi/ack TBD (BPG-17 AC04; BPG-20) |
    | UI → Document module: đọc công khai | Tham chiếu invoice/Merchant | Chỉ thông tin được phép trước trả tiền, không cấp plaintext riêng tư (BPG-31) |
    | UI ↔ Document module: xác thực và xem/tải/lịch sử | Bằng chứng ký ví, tài nguyên; giao thức challenge/nonce TBD | Nội dung được phép/Receipt PDF/lịch sử Customer; permission denied, thiếu CID/file, tải lỗi (BPG-21/22) |
    
    Không suy diễn request từ browser là payment đã xác minh. Payment API xác minh; Document module xác thực nguồn bàn giao nội bộ và quyền truy xuất theo interface cần thống nhất Q-04/08. UI không nhận khóa giải mã công khai.
    
    ## 5. Data Schema — từ điển dữ liệu, chưa phải JSON Schema
    
    | Nhóm | Nội dung bắt buộc về mặt nghiệp vụ theo nguồn | Chưa thống nhất |
    |---|---|---|
    | Invoice on-chain | invoiceId, Order ID, Merchant, tiền gốc, trạng thái; BPG-2 | ABI/types/encoding/read interface |
    | Digital Invoice | Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng; tham chiếu invoiceId/Merchant để link CID; EPIC-03 output B, BPG-19 | Tên thuộc tính item, kiểu tiền/số lượng, required/null, thời điểm upload/mapping |
    | Giá / quote | Giá gốc, discount, số phải trả theo contract và ví Customer; BPG-14/16 | Discount biểu diễn tỷ lệ hay số tiền hoặc cả hai, units/rounding mapping |
    | Payment đã xác minh | invoiceId, Merchant, Customer thực trả, giá gốc, discount, số thực trả, transaction hash; EPIC-03 output B | Wire types, nguồn từng field, version và định danh chống trùng; không lấy quote hiện tại thay giá trị lúc trả |
    | Receipt | PDF tối thiểu invoiceId, giá gốc, discount, thực trả, hash; Receipt CID liên kết đúng invoice; BPG-20 | Interface metadata/schema, mapping và cơ chế giữ một bản chính thức |
    | Merchant Profile | Nhận diện Merchant, chính sách hoàn tiền; Profile CID; BPG-19 | Fields chi tiết và phân loại công khai/nhạy cảm; chính sách không thêm nghiệp vụ refund |
    | CID mapping | Invoice CID, Receipt CID, Profile CID đúng invoiceId/Merchant; EPIC-04 BR01 | Nơi lưu, quyền cập nhật, tính nhất quán; không mặc định on-chain |
    | Trạng thái | Invoice: Unpaid/Paid/Withdrawn; tx: Pending/thành công/thất bại hoặc từ chối; Receipt: có/không | Enum wire và trạng thái chưa đọc được; không phát minh Receipt lifecycle chi tiết |
    
    Không thể chốt schema máy đọc khi chưa có ID encoding, decimals, tiền theo đơn vị nhỏ nhất, định dạng địa chỉ/hash, nullability và error envelope. Round Half Up 2 chữ số là Confirmed; token 18 decimals chỉ Proposed. Tổng mặt hàng phải khớp invoice (BPG-15 AC01); quy tắc đầu vào chi tiết đang On Hold không được tự bổ sung.
    
    ## 6. Xác minh và chống trùng
    
    **Confirmed:** BPG-17 AC02–04 yêu cầu receipt/log InvoicePaid đúng contract, đúng invoiceId và giao dịch thành công; pending/failed/sai contract không Paid. Invoice state đọc lại on-chain; dữ liệu đã xác minh mới chuyển Receipt. BPG-20 yêu cầu một Receipt chính thức; EPIC-04 BR02 tách lỗi IPFS khỏi payment.
    
    **TBD:** cách đối chiếu receipt/log/transaction, nơi lưu tiến độ xử lý/chống trùng, định danh event, ranh giới retry/ack khi listener restart hoặc PDF/upload lỗi, cách bảo đảm dữ liệu gắn deployment/network. Các cơ chế này phục vụ AC hiện hành; không đồng nghĩa bắt buộc checkpoint/backfill/reorg nâng cao hoặc đúng 2 confirmations. Chưa chọn queue/database hoặc khóa idempotency cụ thể.
    
    ## 7. Review, validation và các vấn đề cần xác nhận
    
    Đây là danh sách câu hỏi thiết kế, **không phải BR/AC mới hoặc Implementation Plan**. Mỗi mục ở bản 0.1, trạng thái chưa giải quyết; owner là vai trò đề nghị xác nhận, cá nhân TBD.
    
    | ID / mức | Nguồn, kỳ vọng so với quan sát | Tác động / nội dung cần xác nhận | Owner / kết quả |
    |---|---|---|---|
    | Q-01 / blocker | BPG-31 DoD01/04: cần đồng thuận; nguồn chỉ nêu stack đề xuất | Nhóm chốt stack/version, owner, phiên bản interface và người duyệt; Solidity/Sepolia/MetaMask/Web3.py có căn cứ riêng, không biến toàn stack thành Confirmed | 4 thành viên / BLOCKED |
    | Q-02 / blocker | BPG-5/11/13, BPG-31 DoD03: cần ABI/deployment; chưa có artifacts | Bàn giao ABI/signatures/Event/indexed fields, invoice ID/status encoding, ba addresses, network config/RPC/explorer; môi trường theo BPG-32 chưa có nguồn | EPIC-01/02, BPG-32 / BLOCKED |
    | Q-03 / blocker | BPG-12/14/20: tiền phải khớp; chưa có quy ước wire/on-chain | Chốt decimals/units/rounding, nguồn từng field receipt, cách đọc giá và Customer tại thời điểm thanh toán, NFT interface; không dùng quote sau payment để tái tính lịch sử | EPIC-01/02/03/04 / BLOCKED |
    | Q-04 / blocker | EPIC-03/04 output C: cần API/schema sớm; nguồn chưa có wire contract | Chốt method/path, types/required/null, error codes, auth nội bộ, dữ liệu payment, Invoice/Profile/Receipt schemas, cách frontend theo dõi tx | EPIC-03/04 / BLOCKED |
    | Q-05 / major | BPG-16 AC01 đọc trực tiếp; BPG-17 flow 1 qua API; hai đường chưa phân vai | Proposed: Checkout đọc trực tiếp bằng wallet/read provider, API cấp trạng thái đã xác minh; phương án API-only cần làm rõ AC01 trước khi chọn. Chốt nguồn hiển thị khi dữ liệu tạm lệch; chi phí là hai đường cần đồng bộ | EPIC-03 / BLOCKED, cần review |
    | Q-06 / blocker | BPG-17 AC04 và BPG-20: chống trùng cả hai phía; thiếu cơ chế | Proposed: thống nhất định danh payment/event và mapping Receipt chính thức giữa hai module. Chọn nơi giữ trạng thái, ack/retry và khôi phục sau lỗi; không mặc định số retry hay queue. Tránh bỏ sót Receipt sau khi đã đánh dấu event xử lý | EPIC-03/04 / BLOCKED |
    | Q-07 / major | BPG-15/18: create/withdraw/refresh đúng chain; chưa có read/lookup interface | Chốt cách lấy invoiceId sau create, liệt kê invoice Merchant, khôi phục tx hash/status sau refresh và nhận lỗi revert; Event thêm tên cụ thể không bắt buộc | EPIC-01/03 / BLOCKED |
    | Q-08 / blocker | BPG-19–22: quyền/chống replay/mã hóa bắt buộc; chi tiết chưa bàn giao | Chốt ma trận tài nguyên/vai trò, trường công khai Checkout, challenge/signature/session/chống replay, giữ khóa, CID mapping, thứ tự upload/link Invoice. Không áp TTL 5/60 phút hoặc AES như đã duyệt | EPIC-04 phối hợp 03 / BLOCKED |
    | Q-09 / major | BPG-21 cần lịch sử tài liệu; BPG-18 hoãn lịch sử giao dịch chi tiết | Không có mâu thuẫn trực tiếp; chốt UI/owner cho lịch sử hóa đơn của Customer thực trả, xem/tải PDF; giữ search/filter/pagination ngoài MVP | EPIC-03/04 / BLOCKED, cần review |
    | Q-10 / major | BPG-31 nhắc 17 BR/100 AC; bộ nguồn có 17 BR và chỉ 16 AC EPIC-03 | Đối chiếu Story liên Epic, BPG-32 và rubric gốc khi được cung cấp; không tuyên bố kiểm đủ 100 AC hoặc DoD hoàn tất | BA/nhóm và EPIC-05/06 / BLOCKED |
    
    Đã đối chiếu ngữ nghĩa với 11 nguồn và ba tài liệu Phase 3 còn lại: PASS về phạm vi/truy vết, không có mâu thuẫn BR/AC trực tiếp được chứng minh. API/ABI/schema thực thi và readiness tích hợp vẫn BLOCKED. Không có xác nhận bên ngoài repository hay kết quả kiểm thử runtime trong lần phân tích này.
    # Phase 3 — Payment Workflow
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
    | Nguồn / upstream | [11 nguồn Phase 1–2](../business-rules.md#1-căn-cứ-và-cách-đọc), không ghi version |
    | Change log | 0.1: luồng Merchant/Customer, verification, Receipt và ngoại lệ |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). Luồng dưới đây mô tả hành vi **Confirmed**; thứ tự gọi/interface chưa có trong nguồn được ghi Proposed/TBD, không phải kế hoạch triển khai. ABI/API/data dictionary dùng chung tại [integration-contracts](integration-contracts.md).
    
    ## 1. Điều kiện và trạng thái
    
    Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).
    
    Approve, createInvoice, payInvoice và withdrawFunds là các giao dịch có kết quả riêng. Approve thành công không Paid; ký ví chứng minh sở hữu tài liệu cũng không Paid. Invoice status, transaction status và tình trạng có/không Receipt được hiển thị tách biệt (BPG-17/18; EPIC-04 BR02).
    
    ## 2. Merchant — Create Invoice
    
    1. Merchant kết nối MetaMask; nhập Order ID, mặt hàng, số lượng và đơn giá. Tổng mặt hàng khớp tiền invoice, tiền >0, Order ID duy nhất trong Merchant (BPG-15 AC01; EPIC-01 BR02). Quy tắc định dạng/độ chính xác đầu vào chưa chốt, không áp giới hạn On Hold.
    2. Merchant ký createInvoice theo ABI do EPIC-01 bàn giao. UI theo dõi Pending/hash khi có; từ chối/revert/RPC xử lý tại §6.
    3. Khi giao dịch thành công, đọc lại invoiceId, Merchant, tiền và Unpaid từ chain; Dashboard tạo link **hoặc** QR mở đúng Checkout (BPG-15 AC02–03). Cách lấy ID/read interface TBD Q-02/07.
    4. Cung cấp dữ liệu Digital Invoice và invoiceId/Merchant cho EPIC-04 upload/map CID (EPIC-03 output B; BPG-19). **TBD Q-08:** thứ tự upload trước/sau giao dịch và xử lý mapping dở dang; không có căn cứ bắt contract chờ IPFS. Merchant Profile do EPIC-04 quản lý, EPIC-03 tích hợp upload/truy xuất theo interface.
    
    ## 3. Customer — Connect Wallet, Approve, Payment
    
    1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
    2. Kết nối MetaMask trên mạng phù hợp; đọc balance, allowance và NFT hợp lệ; lấy giá gốc, discount, số phải trả do contract xác định cho Customer (EPIC-02 BR02/04; BPG-16). NFT có trước payment giảm 10% một lần, Round Half Up 2 chữ số; UI không quyết định tiền thực thu.
    3. Nếu allowance thiếu, Customer ký approve MyUSD cho đúng PaymentGateway; theo dõi kết quả rồi đọc lại allowance. Nếu đủ thì không cần approve. Giá trị approve cụ thể TBD; contract không thu phần allowance dư (BPG-12).
    4. Customer ký payInvoice. Gateway kiểm tra invoice Unpaid và balance/allowance đủ, thu đúng thực trả, áp dụng ưu đãi và mint theo EPIC-01/02: một NFT mỗi invoice thành công có số thực trả >100 MYUSD; bằng/dưới ngưỡng không mint (BPG-3/12–14).
    5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
    6. Chỉ sau xác minh mới chuyển payment cho Receipt module; không chờ IPFS để xác nhận payment. Việc đọc trực tiếp/API phối hợp **Proposed**, xem Q-05.
    
    ```mermaid
    sequenceDiagram
      actor C as Customer
      participant UI as Checkout - EPIC-03
      participant W as MetaMask
      participant P as Sepolia PaymentGateway
      participant T as MyUSD / NFT - EPIC-02
      participant V as Web3.py API / Listener
      participant D as Receipt / Documents - EPIC-04
      participant I as IPFS
      C->>UI: Mo link / QR invoice
      UI->>P: Doc invoice truc tiep qua RPC
      P-->>UI: Invoice / trang thai
      C->>W: Ket noi vi
      UI->>P: Doc gia theo Customer
      UI->>T: Doc balance / allowance / NFT
      P-->>UI: Gia goc / discount / so phai tra
      alt Allowance chua du
        UI->>W: Yeu cau ky approve PaymentGateway
        W->>T: Gui approve
        T-->>UI: Ket qua qua receipt / doc lai allowance
      end
      UI->>W: Yeu cau ky payInvoice
      alt Tu choi ky
        W-->>UI: Tu choi - khong xac nhan Paid
      else Gui giao dich
        W->>P: payInvoice qua RPC
        W-->>UI: Tx hash / Pending
        alt Revert
          P-->>V: Receipt that bai
          V-->>UI: Loi - khong xac nhan Paid
        else Thanh cong
          P->>T: Thu dung MyUSD / NFT theo quy tac
          P-->>V: Receipt / InvoicePaid qua RPC
          V->>V: Xac minh contract / invoiceId / thanh cong
          V->>P: Doc du lieu on-chain can bo sung
          V-->>UI: Payment da xac minh / trang thai chain
          V->>D: Payment da xac minh - giao thuc TBD
          D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
          D->>I: Upload PDF da ma hoa
          alt Upload thanh cong
            I-->>D: Receipt CID
            D-->>UI: Co Receipt / tham chieu theo quyen
          else IPFS loi
            I-->>D: Loi upload
            D-->>UI: Chua co Receipt / loi tai lieu
            Note over UI,D: Ket qua payment khong bi dao nguoc
          end
        end
      end
    ```
    
    Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).
    
    ## 4. Merchant — Withdraw
    
    Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.
    
    ```mermaid
    sequenceDiagram
      actor M as Merchant
      participant UI as Dashboard - EPIC-03
      participant W as MetaMask
      participant P as PaymentGateway - EPIC-01
      participant D as Documents - EPIC-04
      M->>UI: Nhap Order ID / items / quantity / price
      UI->>UI: Tinh tong va kiem tra khop invoice
      UI->>W: Ky createInvoice theo ABI TBD
      W->>P: Gui createInvoice qua RPC
      UI->>P: Xac minh giao dich / doc lai invoice
      P-->>UI: invoiceId / Merchant / tien / Unpaid
      UI-->>M: Link hoac QR dung Checkout
      UI->>D: Digital Invoice / invoiceId / Merchant
      Note over UI,D: Thu tu upload va mapping can chot Q-08
      Note over M,P: Customer thanh toan thanh cong theo luong tren
      M->>UI: Yeu cau rut
      UI->>P: Doc trang thai / Merchant so huu
      P-->>UI: Paid / dieu kien rut
      UI->>W: Ky withdrawFunds
      W->>P: Gui withdrawFunds qua RPC
      P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
      UI-->>M: Ket qua / hash / explorer
    ```
    
    Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).
    
    ## 5. Payment Verification, Receipt và IPFS
    
    - **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
    - **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20).
    - **TBD Q-06:** cùng một Event xử lý lại, restart hoặc upload lỗi cần thống nhất định danh và ranh giới chống trùng/khôi phục giữa hai module. Không tuyên bố exactly-once delivery hoặc chọn kho lưu khi chưa có quyết định.
    - **Confirmed — truy xuất:** UI gửi tham chiếu tài nguyên và tham gia xác minh chữ ký ví; EPIC-04 chống replay, kiểm vai trò/quan hệ, giải mã và chỉ trả tài liệu cho người có quyền. Customer lịch sử là ví thực tế thanh toán; Merchant quyền theo tài nguyên (BPG-21/22). Ma trận cụ thể và cơ chế ký/challenge TBD Q-08/09.
    
    ## 6. Transaction Status và Exception Handling
    
    | Tình huống | Hành vi có căn cứ / giới hạn |
    |---|---|
    | Chưa ký hoặc bị từ chối | Báo từ chối; hash chỉ khi có; không tự Paid (BPG-16 AC03–04, BPG-18 AC03) |
    | Sai mạng | Báo lỗi rõ, không xác nhận Paid; hướng dẫn/switch-network cụ thể TBD (BPG-16 AC04) |
    | Pending approve/create/pay/withdraw | Hiển thị giao dịch Pending tách invoice status; Pending không Paid (BPG-18 AC01) |
    | Approve thành công | Đọc lại allowance, tiếp tục pay khi đáp ứng; invoice chưa thành Paid từ approve (BPG-12/16) |
    | Thiếu MyUSD/allowance hoặc gas, revert | Không ghi nhận Paid từ giao dịch lỗi; hiển thị nguyên nhân dễ hiểu; MyUSD dùng trả invoice, ETH dùng gas (BPG-12/16/18; EPIC-01 BR04) |
    | Invoice không tồn tại/đã Paid hoặc Withdrawn | Không cho thanh toán; đọc lại trạng thái; không thanh toán lặp (BPG-16 AC02; EPIC-01 BR03) |
    | Sai ví rút hoặc chưa Paid/đã rút | Báo quyền/điều kiện không hợp lệ; contract không cho rút trái BR05 (BPG-15 AC04; BPG-4) |
    | RPC lỗi, receipt chưa đọc được | Thông báo RPC, chưa đủ căn cứ xác nhận kết quả; không suy diễn thành Paid hoặc on-chain failed (BPG-17 AC03; BPG-18 AC03) |
    | Receipt failed hoặc Event không đúng contract/invoice | Không công nhận payment đó, không kích hoạt Receipt; trạng thái invoice đọc lại chain, không dùng tx lỗi ghi đè payment hợp lệ khác (BPG-17 AC02–03) |
    | Event lặp | Không tạo hành động/Receipt trùng; cơ chế TBD Q-06 (BPG-17 AC04; BPG-20) |
    | IPFS upload/retrieve lỗi, thiếu CID/file | Báo lỗi tài liệu/có hoặc chưa có Receipt; không đảo payment, không yêu cầu thanh toán lại; phục hồi kỹ thuật TBD (BPG-20/21) |
    | Truy cập tài liệu không hợp lệ | EPIC-04 từ chối, UI báo permission denied; không trả dữ liệu/khóa riêng tư (BPG-22) |
    | Refresh | Đọc lại trạng thái on-chain và bằng chứng tx khi có; không tự gửi pay lần nữa; lookup/hash persistence TBD Q-07 (BPG-18 AC04) |
    
    Không bổ sung lifecycle tx dropped/replaced nâng cao, ngưỡng confirmations cố định hoặc Receipt status chi tiết. Chưa có error code/HTTP status được duyệt; bảng là hành vi nguồn, không phải enum wire mới.
    
    ## 7. Validation
    
    PASS về nội dung thiết kế: create/link/withdraw ↔ BPG-15 AC01–04; checkout/wallet/payment ↔ BPG-16 AC01–04; verification/idempotency ↔ BPG-17 AC01–04; trạng thái/lỗi/refresh ↔ BPG-18 AC01–04. Receipt/CID/quyền giữ owner EPIC-04 và money/NFT giữ owner EPIC-01/02, nhất quán ba file còn lại.
    
    BLOCKED về interface thực tế: Q-02–Q-09 tại [review register](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa chạy demo, kiểm thử contract/API hoặc xác nhận thứ tự nội bộ contract. Không biến sơ đồ thành bằng chứng implementation hay nghiệm thu AC.
    ✓ • 371ms

## Activity

    $ Get-ChildItem -LiteralPath docs/local/dependencies -File | ForEach-Object { Write-Output "### $($_.Name)"; Get-Content -LiteralPath $_.FullName -Encoding UTF8 }
    ### BPG-31.md
    # [TASK] Define Tech Stack & System Architecture – Thống nhất công nghệ và kiến trúc
    
    ## Mục tiêu
    
    Thống nhất công nghệ và hợp đồng giao tiếp giữa 4 thành phần trước khi các thành viên phát triển song song. Task độc lập, phục vụ EPIC-01 đến EPIC-04.
    
    ## Công việc cần thực hiện
    
    * Chốt tech stack phù hợp đề tài: Solidity/Hardhat/OpenZeppelin; React/Vite/ethers.js; Python/FastAPI/Web3.py; IPFS/Pinata; Ethereum Sepolia (đây là stack đề xuất, cần cả nhóm thống nhất).
    * Vẽ sơ đồ kiến trúc: Merchant/Customer → Frontend/MetaMask → PaymentGateway/Token/NFT; backend Event Listener → Receipt PDF/IPFS.
    * Định nghĩa interfaces và dữ liệu chung: `invoiceId`, số tiền/decimals, ABI & contract addresses, `createInvoice()`, `payInvoice()`, `withdrawFunds()`, `InvoicePaid`, JSON hóa đơn/receipt, CID và API.
    * Đồng bộ quy tắc nghiệp vụ với 17 BR tại các Epic và 100 AC tại Story; sử dụng BR/AC hiện hành làm chuẩn, không đưa yêu cầu On Hold vào phạm vi MVP.
    * Thống nhất trách nhiệm tích hợp của từng thành viên, cách lưu tài liệu và cập nhật thay đổi.
    
    ## Acceptance / Definition of Done
    
    * **DoD01:** Có danh sách stack đã được 4 thành viên đồng ý.
    * **DoD02:** Có sơ đồ kiến trúc và luồng thanh toán tổng quan trong repository/tài liệu nhóm.
    * **DoD03:** Có bản mô tả contract interface, event, API, schema và quy tắc quan trọng đủ để các phần phát triển độc lập.
    * **DoD04:** Các thành viên đã review, thống nhất phiên bản giao diện chung và biết đầu mối hỗ trợ.
    
    **Phân biệt:** Đây là tài liệu thiết kế đầu dự án, không thay thế US-21 (báo cáo kiến trúc cuối kỳ).
    
    ## Quy ước tích hợp MVP
    
    * **Smart Contract (BPG-1):** Sepolia; Invoice ID duy nhất, Order ID duy nhất theo Merchant, số tiền > 0, Merchant cố định; Unpaid → Paid → Withdrawn. Không sửa/xóa/hủy hoặc thanh toán trùng. Chỉ Merchant sở hữu được rút toàn bộ tiền thực thu một lần, phí dịch vụ 0%, gas bằng ETH do người gửi trả.
    * **Token/NFT (BPG-6):** MyUSD ERC-20 thử nghiệm; balance và allowance phải đủ, transferFrom đúng số tiền phải trả, không thu allowance dư. Giảm 10% nếu đã sở hữu NFT trước thanh toán, không cộng dồn; Round Half Up đến 2 chữ số thập phân. Mint một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD.
    * **Frontend/Web3.py (BPG-7):** MetaMask ký giao dịch; không thu private key/seed phrase. Dashboard tạo hóa đơn có tổng mặt hàng khớp số tiền, link/QR dẫn đến Checkout. Blockchain là nguồn chính; Web3.py xác minh giao dịch thành công trước khi ứng dụng cập nhật Paid; phân biệt trạng thái giao dịch và hóa đơn.
    * **IPFS/RBAC (BPG-8):** Invoice JSON, Merchant Profile, Receipt PDF liên kết đúng CID. Backend tự động tạo một biên lai chính thức sau thanh toán thành công, có giá gốc, chiết khấu, số thực trả, transaction hash; mã hóa trước upload. Lỗi IPFS không đảo ngược thanh toán. Checkout được đọc dữ liệu công khai cần thiết; tài liệu riêng tư yêu cầu xác minh chữ ký ví và quyền theo tài nguyên.
    * **Giao tiếp giữa các module cần thống nhất:** ABI, contract addresses, hàm createInvoice/payInvoice/withdrawFunds, dữ liệu đọc hóa đơn và số phải trả, event InvoicePaid, schema Invoice/Receipt/Profile, CID mapping, API xác thực và truy xuất tài liệu. Thiết kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
    * **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
    * **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.
    
    Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
    ### EPIC-01.md
    # EPIC-01 | Smart Contract & Payment Core
    
    ## Mục tiêu
    
    Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.
    
    ## Mô tả
    
    Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.
    
    ## Phạm vi (4 User Stories)
    
    * US-01: Create Invoice – Tạo hóa đơn.
    * US-02: Pay Invoice – Thanh toán hóa đơn.
    * US-03: Withdraw Funds – Rút tiền.
    * US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.
    
    ## Hoàn thành khi
    
    Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
    * **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
    * **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
    * **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
    * **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
    * **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
    * **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
    * **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
    * **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
    * **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
    * **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
    * BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
    * BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
    * BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
    * Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.
    
    ### EPIC-02.md
    # EPIC-02 | ERC-20 Token & Loyalty NFT
    
    ## Mục tiêu
    
    Tạo token thanh toán MyUSD và NFT khách hàng thân thiết, tích hợp thanh toán và chiết khấu ngay trong Smart Contract.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-05: Create MyUSD ERC-20 Token
    * US-06: ERC-20 Approve & TransferFrom Payment
    * US-07: Mint Loyalty NFT
    * US-08: Apply Loyalty NFT Discount
    
    ## Hoàn thành khi
    
    Deploy token và NFT contract trên Sepolia; demo approve/transferFrom, mint một NFT cho mỗi hóa đơn có số tiền thực trả trên 100 MYUSD và chiết khấu cố định 10% cho ví đã sở hữu NFT hợp lệ; có giao dịch minh chứng.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 4 (10 điểm); kết nối với nghiệp vụ thanh toán ở Tiêu chí 1.
    
    ## Business Rules
    
    * **BR01:** Sử dụng MyUSD ERC-20 thử nghiệm, không đại diện cho tiền thật.
    * **BR02:** Customer sở hữu Loyalty NFT hợp lệ trước khi thanh toán được giảm 10%. Không cộng dồn chiết khấu khi sở hữu nhiều NFT.
    * **BR03:** Tự động Mint một NFT cho mỗi hóa đơn thanh toán thành công có số tiền thực trả lớn hơn 100 MYUSD.
    * **BR04:** Smart Contract quyết định số tiền thực trả. Áp dụng Round Half Up đến hai chữ số thập phân.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-05 / BPG-11 – Create MyUSD:** Source code MyUSD ERC-20, ABI, Contract Address trên Sepolia; thông số token (tên, ký hiệu, decimals, nguồn cung đã thống nhất); ví thử nghiệm được cấp token; minh chứng balanceOf/transfer/approve/transferFrom. MyUSD là token thử nghiệm, không bảo đảm bằng tiền thật.
    * **US-06 / BPG-12 – Approve & TransferFrom:** Interface ERC-20 cho PaymentGateway; balance, allowance, số tiền cần thanh toán, kết quả chuyển token và số dư/allowance trước–sau. Minh chứng chỉ thu đúng số tiền phải trả; thiếu balance/allowance hoặc thanh toán lặp không được ghi nhận Paid.
    * **US-07 / BPG-13 – Mint Loyalty NFT:** Source code Loyalty NFT ERC-721, ABI, Contract Address trên Sepolia; dữ liệu tokenId và owner address truy vấn được. Minh chứng mint đúng một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD; không mint tại ngưỡng bằng/dưới 100 hoặc giao dịch thất bại.
    * **US-08 / BPG-14 – NFT Discount:** Interface kiểm tra NFT hợp lệ và logic tính giá gốc, chiết khấu, số tiền phải trả; giảm cố định 10% một lần cho ví đã có NFT trước thanh toán, Round Half Up đến hai chữ số thập phân, không cộng dồn. Minh chứng có/không có NFT và Checkout khớp kết quả Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** MyUSD và Loyalty NFT ABI/Contract Address; interface balanceOf, allowance, transferFrom, kiểm tra quyền sở hữu NFT và mint; quy ước decimals, tính chiết khấu, số tiền thực trả và điều kiện thưởng. Logic tích hợp trong PaymentGateway do EPIC-01/02 phối hợp, không tính giảm giá hai lần.
    * **Cho EPIC-03 (BPG-7):** Token/NFT ABI và địa chỉ contract; interface đọc balance, allowance, sở hữu NFT; quy ước approve cho PaymentGateway, cách hiển thị số tiền phải trả do Smart Contract xác định và thông tin NFT nhận được.
    * **Cho EPIC-04 (BPG-8), qua dữ liệu thanh toán đã xác minh của EPIC-01/03:** Giá trị chiết khấu và số tiền thực trả dùng trên Receipt; không lấy số tiền từ dữ liệu hiển thị chưa xác nhận.
    * **Cho EPIC-05/06:** Địa chỉ contract, ví/token thử nghiệm, kết quả test ERC-20, NFT và discount, Transaction Hash minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface ERC-20/NFT, thông số token và quy ước tính tiền theo BPG-31; cung cấp ABI, địa chỉ Sepolia và dữ liệu ví thử nghiệm sau deploy. Không gửi Private Key/Seed Phrase. Tên hàm mint và interface chi tiết thống nhất với EPIC-01; không bổ sung chức năng Faucet, Burn hoặc ưu đãi ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-11: Faucet, burn token, quản lý nguồn cung nâng cao.
    * BPG-13: Soulbound NFT (cấm chuyển nhượng), khôi phục NFT khi mất ví, NFT marketplace.
    * BPG-14: Nhiều chương trình ưu đãi hoặc tỷ lệ chiết khấu tùy chỉnh.
    
    ### EPIC-04.md
    # EPIC-04 | IPFS Storage & Access Control
    
    ## Mục tiêu
    
    Lưu và truy xuất hóa đơn/biên lai/tài liệu người bán bằng IPFS, đồng thời áp dụng RBAC bảo vệ quyền xem tài nguyên.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-13: Upload Digital Invoice & Merchant Profile
    * US-14: Generate & Upload Payment Receipt PDF
    * US-15: Retrieve Invoice & Receipt From IPFS
    * US-16: Role-Based Access & Sensitive Data Protection
    
    ## Hoàn thành khi
    
    IPFS chứa đủ ba loại dữ liệu: Invoice JSON, Receipt PDF, Merchant Profile; demo upload và retrieve; có kiểm soát quyền theo vai trò và mã hóa dữ liệu nhạy cảm trước khi đưa lên IPFS.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 3 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Digital Invoice, Payment Receipt và Merchant Profile phải liên kết đúng tài nguyên thông qua CID.
    * **BR02:** Mỗi hóa đơn thanh toán thành công có một biên lai chính thức. Lỗi IPFS không làm thay đổi kết quả thanh toán Blockchain.
    * **BR03:** Dữ liệu nhạy cảm phải được mã hóa trước khi lưu lên IPFS. Không công khai khóa giải mã.
    * **BR04:** Quyền truy cập tài nguyên riêng tư được xác định dựa trên quyền sở hữu ví, vai trò và quan hệ với tài nguyên.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-13 / BPG-19 – Upload Digital Invoice & Merchant Profile:** Digital Invoice JSON chứa mặt hàng, số lượng, đơn giá; Merchant Profile chứa thông tin nhận diện và chính sách hoàn tiền. Chức năng upload IPFS, CID hợp lệ và mapping CID đúng invoiceId/Merchant; truy xuất đúng nội dung, không lưu dữ liệu cá nhân nhạy cảm dưới dạng plaintext.
    * **US-14 / BPG-20 – Generate & Upload Receipt:** Module tự động tạo Payment Receipt PDF từ giao dịch đã xác minh thành công, chứa tối thiểu invoiceId, giá gốc, chiết khấu, số thực trả và Transaction Hash. PDF được mã hóa trước upload, có Receipt CID và mapping đúng hóa đơn. Mỗi hóa đơn thanh toán thành công có một biên lai chính thức; Event lặp không tạo bản sao; lỗi IPFS không đảo ngược thanh toán.
    * **US-15 / BPG-21 – Retrieve Documents:** Chức năng/API đọc đúng CID, truy xuất Invoice JSON, Receipt PDF, Merchant Profile; giải mã khi có quyền, hỗ trợ xem/tải PDF và lịch sử hóa đơn của Customer thực tế đã thanh toán; thông báo lỗi thiếu CID/file hoặc tải thất bại.
    * **US-16 / BPG-22 – RBAC & Sensitive Data Protection:** Ma trận quyền Merchant/Customer theo từng tài nguyên; cơ chế xác minh chữ ký sở hữu ví, kiểm tra quan hệ với hóa đơn, mã hóa/giải mã và từ chối truy cập trái phép. Có minh chứng truy cập được phép/bị từ chối và không thể đọc plaintext nhạy cảm chỉ bằng CID; không công khai khóa giải mã.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-03 (BPG-7):** Document API/Interface cho upload Invoice/Profile, truy xuất thông tin được phép công khai trước thanh toán, xem lịch sử và tải biên lai theo quyền; CID hoặc tham chiếu tài nguyên, kết quả truy xuất, trạng thái có/không có biên lai và thông báo lỗi. Quy ước request/response, xác thực chữ ký ví, permission denied và dữ liệu tài liệu đã giải mã chỉ cung cấp cho người có quyền.
    * **Phối hợp EPIC-01/03:** Quy ước mapping invoiceId/Merchant với Invoice CID, Receipt CID và Profile CID. Nhận dữ liệu on-chain đã xác minh để tạo Receipt, đối chiếu Merchant sở hữu và Customer đã thanh toán. Không yêu cầu PaymentGateway chờ upload IPFS mới được Paid hoặc Withdrawn.
    * **Cho EPIC-05/06:** Ba loại tài liệu mẫu, CID và minh chứng upload/retrieve, PDF mở được có Transaction Hash, kết quả kiểm thử mã hóa/RBAC, xử lý Event lặp và lỗi IPFS; không đưa secret hoặc khóa giải mã vào minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước schema Invoice/Profile/Receipt, quy ước CID mapping, ma trận quyền và Document API contract để EPIC-03 tích hợp với mock data. Sau khi triển khai, cung cấp API hoạt động và CID mẫu trên IPFS cùng hướng dẫn kiểm thử theo quyền. Vị trí lưu mapping, tên endpoint và kỹ thuật triển khai cụ thể thống nhất theo BPG-31; không bổ sung nghiệp vụ ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-19: Ràng buộc độ dài từng trường dữ liệu và quản lý phiên bản hồ sơ nâng cao.
    * BPG-20: Retry tự động đúng 3 lần, trạng thái Receipt chi tiết.
    * BPG-21: Search/filter/pagination lịch sử.
    * BPG-22: Thời hạn nonce 5 phút/session 60 phút cố định, quản lý và xoay vòng khóa nâng cao. Xác thực quyền sở hữu ví, chống phát lại chữ ký, bảo vệ khóa và RBAC cơ bản vẫn thuộc MVP.
    
    ### EPIC-05.md
    # EPIC-05 | Integration, Security & Testing
    
    ## Mục tiêu
    
    Kiểm thử điều kiện nghiệp vụ, bảo mật và tích hợp E2E để đảm bảo demo thanh toán chính xác, ổn định.
    
    ## Mô tả
    
    Epic kiểm thử tích hợp và nghiệp vụ theo Business Rules của EPIC-01 đến EPIC-04; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-17: Payment & Withdrawal Negative Tests
    * US-18: End-to-End Payment Flow
    * US-19: Token, NFT, IPFS & RBAC Integration Tests
    * US-20: Testnet Demo Data & Evidence
    
    ## Hoàn thành khi
    
    Test đủ luồng tích cực/tiêu cực và các chức năng rubric; lưu bằng chứng chạy thật trên testnet; mục tiêu 0 lỗi giao dịch trong demo (rubric cho phép tối đa 1).
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Đảm bảo chất lượng cho Tiêu chí 1–4.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-5/BPG-23–26: Số lượng test case cố định và số lần diễn tập bắt buộc; CI/CD nâng cao. Vẫn kiểm thử đầy đủ BR/AC hiện hành và lưu minh chứng.
    
    ### EPIC-06.md
    # EPIC-06 | Documentation, Presentation & Demo
    
    ## Mục tiêu
    
    Hoàn thiện báo cáo, slide và minh chứng demo đúng quy định Rubik.xlsx, có liên hệ giá trị thanh toán xuyên biên giới.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-21: Technical Report & Architecture
    * US-22: Word Report Format & References
    * US-23: Presentation Slides
    * US-24: Final Demo & Rubric Checklist
    
    ## Hoàn thành khi
    
    Báo cáo và slide không lỗi chính tả; hình/bảng có caption; có bảng chữ viết tắt, tài liệu tham khảo; font Word >14 và slide >18; màu tương phản; nếu dùng video phải có caption; đối chiếu tất cả 5 nhóm tiêu chí.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 5 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Word và Slide phải đáp ứng đầy đủ yêu cầu định dạng trong Rubik.xlsx.
    * **BR02:** Báo cáo, kiểm thử và Demo phải có minh chứng thực tế. Video nếu sử dụng phải có Caption.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-27: Bắt buộc đủ 5 sơ đồ kỹ thuật.
    * BPG-28: Giãn dòng, font family cụ thể, chuẩn IEEE bắt buộc.
    * BPG-29: Bắt buộc 15 slide.
    * BPG-30: Bộ tài liệu bàn giao mở rộng. Vẫn tuân thủ đầy đủ Rubik và yêu cầu chính thức của giảng viên.
    
    ✓ • 437ms

## Assistant

Tôi đề xuất bàn giao interface trước, xây phần đọc/xác minh của BPG-17 làm nền cho Dashboard và Checkout, rồi hoàn tất withdraw, Receipt và E2E. BPG-18 sẽ đi xuyên suốt các giai đoạn để trạng thái/lỗi được xử lý ngay từ đầu. Kế hoạch sẽ phân biệt kiểm thử mock với nghiệm thu trên Sepolia.

## Activity

    file changes: Completed · 1 changes
    Add: D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\docs\local\implementation-plan.md
    # Implementation Plan — EPIC-03: Frontend DApp & Web3 Integration
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / phiên bản | P3-PLAN / 0.1 |
    | Trạng thái / ngày | Draft — Proposed, chờ review / 2026-11-29 |
    | Owner | Vai trò phụ trách EPIC-03; cá nhân, effort và lịch triển khai TBD |
    | Upstream | AGENTS.md; 15 tài liệu Markdown hiện có trong docs/local; Phase 3 v0.1, nguồn Phase 1–2 không ghi version |
    | Change log | 0.1: đề xuất thứ tự công việc, dependencies, deliverables và kiểm thử; chưa triển khai |
    
    ## 1. Căn cứ, mục tiêu và phạm vi
    
    Tuân thủ [AGENTS.md](../../AGENTS.md), [EPIC-03/BPG-7](requirements/EPIC-03.md) và toàn bộ AC01–AC04 tại [BPG-15](requirements/US09-BPG-15.md), [BPG-16](requirements/US10-BPG-16.md), [BPG-17](requirements/US11-BPG-17.md), [BPG-18](requirements/US12-BPG-18.md). Tham chiếu [Business Rules](business-rules.md), [System Architecture](architecture/system-architecture.md), [Integration Contracts](architecture/integration-contracts.md), [Payment Workflow](architecture/payment-workflow.md), [BPG-31](dependencies/BPG-31.md) và dependencies [EPIC-01](dependencies/EPIC-01.md), [EPIC-02](dependencies/EPIC-02.md), [EPIC-04](dependencies/EPIC-04.md), [EPIC-05](dependencies/EPIC-05.md), [EPIC-06](dependencies/EPIC-06.md).
    
    **Confirmed** là yêu cầu nguồn; **Proposed** là cách chia giai đoạn/task/test trong kế hoạch này, chưa phải đồng thuận nhóm; **TBD** là quyết định hoặc artifact chưa bàn giao. Test Case ID chỉ phục vụ truy vết, không tạo AC hay ticket Jira mới. Yêu cầu mới nhất cho phép lập kế hoạch, thay giới hạn “chưa lập Implementation Plan” của lần phân tích trước; các tài liệu nguồn giữ nguyên.
    
    Mục tiêu Confirmed: demo Merchant tạo/rút tiền và Customer thanh toán qua MetaMask trên Sepolia; UI/API lấy dữ liệu on-chain; chỉ xác nhận Paid sau xác minh hợp lệ; tích hợp tài liệu với EPIC-04. Phạm vi EPIC-03 gồm Dashboard, Checkout, Web3.py Payment API/listener, trạng thái/lỗi và phía giao tiếp Invoice/Receipt/lịch sử tài liệu theo quyền.
    
    Không triển khai contract, Token/NFT, module PDF/IPFS/mã hóa/RBAC hoặc thành phần Epic khác khi chưa được phép. Không triển khai On Hold theo nguồn: search/filter/pagination, QR PNG, thống kê/UX nâng cao, đúng 2 confirmations, checkpoint/backfill/reorg nâng cao, lịch sử giao dịch chi tiết, gas UI, dropped/replaced nâng cao; không nhập lại các yêu cầu đang hoãn của Epic khác. Lịch sử hóa đơn Customer phục vụ xem/tải tài liệu vẫn thuộc tích hợp MVP, khác lịch sử giao dịch chi tiết.
    
    ## 2. Thứ tự User Stories — Proposed
    
    1. **G0:** làm rõ hợp đồng tích hợp BPG-31 trước phần phụ thuộc kỹ thuật.
    2. **G1:** BPG-17 phần đọc API/xác minh và BPG-18 phần mô hình trạng thái/lỗi; chuẩn bị nền cho hai UI.
    3. **G2:** BPG-15 phần create/read/link hoặc QR; chưa nghiệm thu toàn Story vì withdraw cần invoice Paid.
    4. **G3:** BPG-16 connect/approve/pay; hoàn thiện listener BPG-17 và trạng thái BPG-18 với payment thật.
    5. **G4:** hoàn tất withdraw BPG-15, handoff Receipt và tích hợp tài liệu EPIC-04; kiểm tra lại idempotency.
    6. **G5:** hồi quy/E2E Sepolia, hoàn tất BPG-18 và bàn giao EPIC-05/06.
    
    BPG-18 được phát triển và kiểm thử cùng từng nghiệp vụ, không đợi cuối mới xử lý lỗi. Sau interface được nhóm review, UI mock và phần backend độc lập có thể làm song song. Mock không cho phép đóng AC yêu cầu blockchain. Chưa ấn định ngày, nhân sự hoặc chọn thư viện mới.
    
    ## 3. Task, deliverables và điều kiện qua giai đoạn
    
    Mã Gx.y là công việc kế hoạch, không thay Jira ID. Mỗi giai đoạn chỉ bắt đầu phần phụ thuộc khi đầu vào tương ứng đã được xác nhận; phần không phụ thuộc vẫn có thể chuẩn bị. Các điều kiện bên dưới là kiểm soát kế hoạch Proposed, không bổ sung AC sản phẩm.
    
    | Giai đoạn / đầu vào | Task EPIC-03 dự kiến | Deliverables và điều kiện kết thúc | Truy vết / test |
    |---|---|---|---|
    | **G0 — Interface readiness**. Đầu vào: nguồn BR/AC và review BPG-31 | G0.1 đối chiếu 16 AC, chốt owner với nhóm; G0.2 cùng EPIC-01/02/04 làm rõ ABI/read-price/Event, tiền, API/schema và auth; G0.3 nhận cấu hình/môi trường BPG-32 và dữ liệu test | Bản interface/schema được nhóm thống nhất, artifact/version/owner rõ; danh sách TBD còn lại và phạm vi bị chặn. Có thể bàn giao interface trước deploy, nhưng chưa coi là địa chỉ/ABI thực. Không tự xác nhận DoD01/03/04 | BPG-31; Q-01–Q-10. Review tài liệu, chưa nghiệm thu runtime |
    | **G1 — Payment API và trạng thái nền**. Cần stack/interface đọc được duyệt; tích hợp thật cần ABI/RPC/address | G1.1 đọc invoice/status bằng Web3.py; G1.2 xây phần xác minh receipt/log đúng contract/invoiceId/thành công; G1.3 chuyển trạng thái/lỗi ra interface đã thống nhất, tách invoice/tx; G1.4 chuẩn bị dữ liệu kiểm thử verifier/chống trùng theo thỏa thuận | Payment API đọc được chain; verifier có kiểm thử thành công/loại bỏ payment không hợp lệ; mô hình hiển thị và lỗi theo contract. Chống trùng nội bộ có thể kiểm thử, nhưng AC04 BPG-17 chưa hoàn tất nếu thiếu phối hợp Receipt | BPG-17 AC01–03, một phần AC04; BPG-18 AC01/03; TC17-01–04, TC18-01/03 |
    | **G2 — Merchant create/read/share**. Cần interface create, cách lấy invoiceId và liệt kê/đọc invoice Merchant, quy ước tiền | G2.1 wallet; G2.2 form Order ID/items, tính tổng khớp invoice; G2.3 ký createInvoice, đọc lại kết quả; G2.4 hiển thị invoice và link hoặc QR đúng Checkout; G2.5 chuẩn bị handoff Digital Invoice theo schema | Dashboard create/read/share; dữ liệu Invoice sẵn sàng chuyển EPIC-04, không tự lưu mapping. Link phải mở được Checkout, có thể kiểm tra mock trước và kiểm lại G3. Withdraw chưa hoàn tất | BPG-15 AC01–03; EPIC-03 output B; TC15-01–03, TC18-01–03 |
    | **G3 — Checkout và payment**. Cần G1/G2, interface token/NFT/giá, ví test; Q-03/05 được làm rõ | G3.1 đọc trực tiếp invoice và trạng thái; G3.2 kết nối MetaMask, đọc balance/allowance/NFT/giá contract; G3.3 approve đúng Gateway nếu thiếu; G3.4 ký payInvoice, xác minh và cập nhật trạng thái; G3.5 hoàn thiện listener tạo payment đã xác minh cho EPIC-04 | Checkout trả tiền thật trên Sepolia, tiền khớp contract; listener đúng deployment, dữ liệu gồm invoiceId/Merchant/Customer/giá gốc/discount/thực trả/hash. Chỉ kiểm thử handoff mock nếu EPIC-04 chưa có, không coi là tích hợp Receipt đạt | BPG-16 AC01–04; BPG-17 AC01–03; BPG-18 AC01–03; TC16-01–04, TC17-01–03, TC-X01 |
    | **G4 — Withdraw và documents**. Cần invoice Paid, interface withdraw và Document API/quyền/chống trùng được duyệt, module EPIC-04 hoạt động | G4.1 UI withdraw đúng Merchant/điều kiện; G4.2 tích hợp Invoice/Profile và CID/tham chiếu theo quyền; G4.3 handoff payment đã xác minh và kiểm tra Event lặp với Receipt; G4.4 xem/tải/lịch sử hóa đơn Customer, ký ví theo interface EPIC-04; G4.5 xử lý lỗi tài liệu độc lập payment | Merchant rút một lần và đọc Withdrawn; Digital Invoice/Profile liên kết đúng; Receipt được EPIC-04 tạo và truy xuất theo quyền; không bản sao; lỗi IPFS không chặn Paid/Withdrawn. Không sửa backend tài liệu hoặc smart contract ngoài quyền được giao | BPG-15 AC04; BPG-17 AC04; EPIC-04 BR01–04/BPG-19–22; TC15-04, TC17-04, TC-X02–04 |
    | **G5 — Hồi quy và bàn giao**. Cần G1–G4 thật, dữ liệu/môi trường và hỗ trợ EPIC-05 | G5.1 refresh/khôi phục trạng thái cho create/pay/withdraw; G5.2 chạy ma trận 16 AC, negative tests và E2E; G5.3 rà secret, lint/build và tests liên quan; G5.4 bàn giao minh chứng và giới hạn | Ma trận kết quả theo AC, hash/explorer, ảnh UI/lỗi và tài liệu có quyền; hướng dẫn chạy/cấu hình không chứa secret; lỗi còn mở/TBD rõ. Nghiệm thu chỉ dựa kết quả thật, nhóm review, không chỉ có mock hoặc kế hoạch | BPG-15–18 toàn bộ AC; EPIC-05/06; TC18-04, TC-X05 và hồi quy toàn bảng |
    
    ## 4. Dependencies và ranh giới bàn giao
    
    | Producer → consumer / Jira | Đầu vào cần nhận / đầu ra phải cung cấp | Giai đoạn bị ảnh hưởng |
    |---|---|---|
    | EPIC-01 → 03; BPG-2–5 | ABI/version/address Sepolia; create/pay/withdraw, invoice/status/read-price, InvoicePaid và cách đọc dữ liệu payment lịch sử | G1–G5; không tự thêm hàm/Event hoặc deploy thay EPIC-01 |
    | EPIC-02 → 01/03; BPG-11–14 | Token/NFT ABI/address, decimals/units, balance/allowance/ownership, quy tắc discount/mint và ví MyUSD thử nghiệm | G2 tính tổng, G3 giá/approve/pay, G5 đối chiếu |
    | EPIC-03 → 04; BPG-15/17 | Digital Invoice/Order/items/tổng và tham chiếu invoiceId/Merchant; payment đã xác minh, hash và Customer thực trả | G0 bàn giao schema sớm; G2/G3 cung cấp dữ liệu; G4 kiểm tích hợp |
    | EPIC-04 → 03; BPG-19–22 | Document API/schema, ma trận quyền, ký ví/chống replay, dữ liệu công khai, CID mapping, Receipt có/không, lịch sử/xem/tải và lỗi | G4; phải thống nhất chống trùng hai phía với BPG-17 AC04 |
    | BPG-31/32 → nhóm | Đồng thuận stack/interface/owner; RPC/network/explorer/API URL, môi trường và dữ liệu test. BPG-32 chỉ được nhắc, chưa có tài liệu chi tiết | G0 và mọi tích hợp thật; không giả định cấu hình là deployment |
    | EPIC-03 → EPIC-05/06; BPG-23–30 | DApp/API, luồng demo, test results, hash/trạng thái/lỗi và minh chứng tài liệu không secret | G5; EPIC-05 chủ trì kiểm thử liên Epic, EPIC-06 báo cáo/demo |
    
    ## 5. Test Cases và AC tương ứng — Proposed cách kiểm chứng
    
    Tất cả case dưới đây **chưa chạy**. Mỗi dòng có thể triển khai thành nhiều phép thử; số dòng không phải số test bắt buộc mới. Fixtures/giá trị tiền cụ thể, công cụ frontend và cách tự động hóa TBD sau G0. Expected result lấy từ nguồn, không áp giới hạn On Hold.
    
    | Test Case / giai đoạn | Tiền điều kiện và thao tác | Kết quả kỳ vọng / AC nguồn |
    |---|---|---|
    | TC15-01 / G2,G5 | Merchant kết nối; nhập items có tổng khớp rồi tạo; thử tổng không khớp | Trường hợp hợp lệ tạo on-chain, đọc lại invoice; không chấp nhận tổng lệch. **BPG-15 AC01** |
    | TC15-02 / G2,G3,G5 | Tạo invoice rồi mở link hoặc quét QR được cung cấp | Checkout đọc đúng invoice tương ứng. **BPG-15 AC02** |
    | TC15-03 / G2–G5 | Đối chiếu Dashboard với dữ liệu contract trước/sau pay/withdraw | Tiền và trạng thái hiển thị khớp chain. **BPG-15 AC03** |
    | TC15-04 / G4,G5 | Merchant sở hữu rút invoice Paid/chưa rút; thử sai ví, Unpaid hoặc đã rút | Chỉ điều kiện hợp lệ rút toàn bộ một lần; sai quyền báo rõ, kết quả Withdrawn. **BPG-15 AC04**, EPIC-01 BR05 |
    | TC16-01 / G3,G5 | Mở invoice biết trước, đối chiếu đường đọc Checkout với chain | Dữ liệu đọc trực tiếp blockchain đúng invoice. **BPG-16 AC01** |
    | TC16-02 / G3,G5 | Thử invoice không tồn tại/Unpaid/Paid/Withdrawn; Customer có/không NFT | Chỉ tồn tại/Unpaid được pay; giá sau discount khớp contract. **BPG-16 AC02** |
    | TC16-03 / G3,G5 | Thực hiện approve khi allowance thiếu và pay bằng MetaMask; kiểm form/request/log | Ví xác nhận giao dịch; không thu private key/seed; approve không tự Paid. **BPG-16 AC03**, EPIC-03 BR01, BPG-12 |
    | TC16-04 / G3,G5 | Từ chối ký, sai mạng, không đủ số dư | Lỗi dễ hiểu; không công nhận Paid từ thao tác/giao dịch không thành công. **BPG-16 AC04** |
    | TC17-01 / G1,G5 | API đọc invoice biết trước trên deployment đã bàn giao | Dữ liệu/trạng thái khớp blockchain. **BPG-17 AC01** |
    | TC17-02 / G1,G3,G5 | Nhận receipt/log InvoicePaid từ payment thật của Gateway | Decode đúng contract/invoiceId; dữ liệu payment được xác minh và đối chiếu chain. **BPG-17 AC02** |
    | TC17-03 / G1,G3,G5 | Cấp giao dịch pending, failed, sai contract hoặc invoiceId không khớp | Không công nhận payment/Paid hoặc tạo Receipt từ bằng chứng không hợp lệ. **BPG-17 AC03**, flow bước 4 |
    | TC17-04 / G1,G4,G5 | Xử lý lại cùng Event; kiểm số hành động và Receipt chính thức trước/sau | Không hành động/Receipt trùng. G1 mock chỉ kiểm phần EPIC-03; G4/G5 phải đối chiếu module EPIC-04 thật. **BPG-17 AC04**, BPG-20 |
    | TC18-01 / G1–G5 | Theo dõi từng tx create/approve/pay/withdraw ở Pending và kết quả | Invoice status tách tx status; Pending/approve success không đồng nghĩa Paid. **BPG-18 AC01** |
    | TC18-02 / G2–G5 | Giao dịch thành công; xem hash/explorer và đối chiếu chain | Có hash, link đúng giao dịch/network; trạng thái invoice đúng. **BPG-18 AC02** |
    | TC18-03 / G1–G5 | Gây revert, từ chối ví, sai mạng, RPC không đọc được | Báo lỗi dễ hiểu; RPC lỗi không bị suy diễn thành on-chain failed/Paid. **BPG-18 AC03** |
    | TC18-04 / G5 | Refresh khi pending và sau create/pay/withdraw | Đọc lại chain, trạng thái đúng; không tự gửi payment lần nữa. Cách khôi phục hash theo Q-07. **BPG-18 AC04** |
    
    Kiểm thử tích hợp bổ sung dưới đây đối chiếu ràng buộc liên Epic và output EPIC-03, không bổ sung AC cho Story:
    
    | Test Case | Tiền điều kiện / kiểm tra | Kết quả kỳ vọng và owner phối hợp |
    |---|---|---|
    | TC-X01 / G3,G5 | Allowance thiếu/đủ/dư; balance thiếu; ví không/có/nhiều NFT; giá cần Round Half Up; thực trả dưới/bằng/trên 100 | Approve đúng Gateway khi cần, thu đúng giá contract không thu allowance dư; discount 10% không cộng dồn; một NFT/invoice chỉ khi thực trả >100. EPIC-01/02 cung cấp fixture/kết quả contract; EPIC-03 đối chiếu UI/payment. EPIC-02 BR02–04, BPG-12–14 |
    | TC-X02 / G4,G5 | Chuyển Invoice/Profile và payment đã xác minh cho Document module; xem Receipt | CID mapping đúng invoice/Merchant; Receipt có invoiceId/giá gốc/discount/thực trả/hash đúng dữ liệu lúc trả; không dùng quote hiện tại tái tính. EPIC-03 output B; BPG-19/20 |
    | TC-X03 / G4,G5 | IPFS lỗi khi upload/retrieve hoặc thiếu CID/file sau payment thành công | UI báo lỗi tài liệu, không yêu cầu pay lại, không đổi Paid/Withdrawn hoặc cấm rút vì thiếu Receipt. EPIC-04 BR02, BPG-20/21 |
    | TC-X04 / G4,G5 | Merchant/Customer thực trả xem/tải/lịch sử; ví không liên quan và chữ ký phát lại thử truy cập theo ma trận được duyệt | Chỉ trả dữ liệu đúng quyền; Checkout chỉ có dữ liệu công khai; không lộ plaintext nhạy cảm/khóa. EPIC-04 thực thi RBAC/mã hóa/chống replay, EPIC-03 kiểm giao tiếp. EPIC-04 BR03–04, BPG-21/22 |
    | TC-X05 / G5 | Merchant create → chia sẻ → Customer approve/pay → verify → Receipt/xem theo quyền → Merchant withdraw → refresh | Toàn luồng Sepolia khớp chain, một Receipt chính thức và đủ bằng chứng hash/UI/lỗi. EPIC-03 mục hoàn thành; EPIC-05 US-18/19/20 |
    
    Kiểm thử local/unit dùng dữ liệu có kiểm soát cho lỗi và verifier; E2E MetaMask/Sepolia và Document module thật cho tích hợp. Không cần ép lỗi phụ thuộc RPC công cộng để thay thế phép thử có kiểm soát; ghi rõ môi trường từng kết quả. Backend đã có pytest trong dependencies; frontend chưa có test runner, không tự chọn framework. Dùng `npm run lint`/`npm run build` trong frontend và `python -m pytest` trong backend khi đã có test tương ứng; các lệnh này chưa chạy trong nhiệm vụ lập kế hoạch. Không áp coverage, số test hoặc confirmations cố định mới.
    
    ## 6. Blockers và TBD
    
    Giữ nguyên Q-ID từ [Integration Contracts §7](architecture/integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận); trạng thái hiện tại chưa giải quyết, không tự chọn phương án kỹ thuật.
    
    | Tham chiếu / mức | Quyết định hoặc bàn giao cần có | Owner cần xác nhận / công việc bị chặn |
    |---|---|---|
    | Q-01 / blocker | Stack/version, owner, phê duyệt interface theo BPG-31 | Nhóm bốn thành viên / G0, phần triển khai phụ thuộc stack |
    | Q-02 / blocker | ABI/signature/Event fields, địa chỉ deployment, network/RPC/explorer, môi trường BPG-32 | EPIC-01/02 và phụ trách môi trường / tích hợp thật G1–G5 |
    | Q-03 / blocker | Decimals/units, mapping Round Half Up, quote theo Customer, nguồn dữ liệu giá/Customer tại thời điểm payment | EPIC-01/02/03/04 / tổng tiền G2, pay G3, Receipt G4 |
    | Q-04 / blocker | API method/path/schema/error/auth nội bộ và cách theo dõi tx | EPIC-03/04 / API và tích hợp G1–G4 |
    | Q-05 / major | Phân vai đọc trực tiếp Checkout và Payment API, đồng bộ khi lệch dữ liệu | EPIC-03 / hoàn thiện G3; không tự chuyển thành API-only |
    | Q-06 / blocker | Định danh chống trùng, nơi giữ trạng thái, ack/khôi phục sau restart hoặc upload lỗi | EPIC-03/04 / nghiệm thu BPG-17 AC04 ở G4/G5; không tự chọn queue/database/retry count |
    | Q-07 / major | Lấy invoiceId, đọc danh sách Merchant, lookup trạng thái/hash khi refresh | EPIC-01/03 / G2/G4 và TC18-04 |
    | Q-08 / blocker | Document permissions, dữ liệu công khai, chữ ký/challenge/chống replay, CID mapping và thứ tự upload/link | EPIC-04 phối hợp 03 / G4; không áp mặc định AES hoặc TTL đang hoãn |
    | Q-09 / major | Phạm vi UI/owner lịch sử hóa đơn và xem/tải theo quyền | EPIC-03/04 / hoàn tất G4; không mở lịch sử giao dịch chi tiết |
    | Q-10 / major | Story/AC ngoài EPIC-03, BPG-32 và rubric gốc chưa cung cấp | BA/EPIC-05/06 / chứng nhận toàn dự án, không chặn truy vết 16 AC EPIC-03 đã có |
    
    Effort, lịch triển khai, người nhận từng task và đường dẫn module mới: **TBD**. Cần nhóm xác nhận khi lên lịch; kế hoạch này không tạo cam kết tiến độ. Chỉ phần phụ thuộc quyết định đang thiếu bị chặn, không coi mọi TBD là lý do dừng toàn bộ công việc độc lập.
    
    ## 7. Risks và cách kiểm soát — Proposed
    
    | Rủi ro | Ảnh hưởng | Kiểm soát dự kiến trong phạm vi EPIC-03 |
    |---|---|---|
    | Artifact/interface thay đổi sau mock | UI/API lệch ABI hoặc schema | G0 ghi phiên bản và owner; đối chiếu lại khi nhận deployment thật, chạy lại case bị ảnh hưởng |
    | Sai đơn vị tiền hoặc quote khác giá lúc trả | Tổng invoice/approve/Receipt sai | Giải quyết Q-03; lấy giá contract và dữ liệu payment lịch sử đã xác minh; không tính discount độc lập |
    | Event lặp hoặc lỗi giữa xác minh và tạo Receipt | Trùng hoặc thiếu biên lai | Chốt Q-06 và kiểm TC17-04/TC-X03; không tuyên bố exactly-once hoặc thêm backfill nâng cao |
    | Hai đường đọc chain/API tạm khác nhau, refresh mất ngữ cảnh tx | Paid sai hoặc gửi pay lại | Làm rõ Q-05/07, kiểm receipt và chain; không xác nhận bằng local UI state |
    | Sepolia/RPC hoặc token/gas thử nghiệm chưa sẵn sàng | Chậm tích hợp/demo | Nhận môi trường/ví test từ owner BPG-32/EPIC-02; tách test mock khỏi bằng chứng thật; không mở faucet/mainnet |
    | Rò secret hoặc bỏ qua quyền tài liệu | Lộ tài liệu/credentials | Không thu khóa/seed, không đưa secret vào VITE_* hoặc minh chứng; tích hợp kiểm quyền EPIC-04, test TC-X04 |
    | Nhầm scaffold/Draft với quyết định đã duyệt; mở rộng On Hold | Rework hoặc vượt scope | Giữ Confirmed/Proposed/TBD, dùng BR/AC nguồn; chuyển vấn đề ngoài Epic đến owner, không tự sửa |
    
    ## 8. Review và giới hạn bàn giao kế hoạch
    
    Đã đối chiếu kế hoạch với AGENTS.md và 15 tài liệu nguồn: cả 16 AC của BPG-15–18 có test truy vết; giai đoạn có đầu vào/deliverable và không chuyển trách nhiệm Epic khác sang EPIC-03. Phạm vi và trạng thái tiền/payment/documents nhất quán với bốn tài liệu Phase 3. Không có quyết định kỹ thuật TBD nào được coi là đã chốt.
    
    Đây là kết quả review tài liệu, không phải test PASS của hệ thống. Chưa code, chưa chạy unit/E2E/testnet hoặc xác nhận hoàn thành BPG-31. Muốn nghiệm thu EPIC-03 cần kết quả thực theo toàn bộ AC hiện hành, minh chứng và review nhóm; chưa thể chứng nhận 100 AC toàn dự án khi bộ nguồn chỉ cung cấp 16 AC Story EPIC-03.

## Activity

    $ $content = Get-Content -LiteralPath docs/local/implementation-plan.md -Raw -Encoding UTF8
        foreach ($m in [regex]::Matches($content,'\]\(([^)]+)\)')) { $target = ($m.Groups[1].Value -split '#')[0]; if (-not (Test-Path -LiteralPath (Join-Path 'docs/local' $target))) { throw "Broken link: $target" } }
        foreach ($story in 15..18) { foreach ($ac in 1..4) { $caseId = 'TC' + $story + '-' + $ac.ToString('00'); if (-not $content.Contains($caseId)) { throw "Missing test case $caseId" } } }
        Write-Output 'PASS: document links and test-case references for all 16 story ACs'
        git status --short
    PASS: document links and test-case references for all 16 story ACs
    ?? AGENTS.md
    ?? docs/
    ✓ • 357ms

## Assistant

Đã tạo [implementation-plan.md](docs/local/implementation-plan.md) sau khi đọc `AGENTS.md` và toàn bộ 15 tài liệu trong `docs/local/`.

Kế hoạch gồm 6 giai đoạn, thứ tự User Stories, tasks, dependencies, deliverables, test cases truy vết đủ 16 AC và danh sách blockers/risks/TBD.

Thứ tự triển khai được đánh dấu **Proposed**; các quyết định kỹ thuật chưa thống nhất vẫn giữ **TBD**.

Đã kiểm tra liên kết và xác nhận toàn bộ file có sẵn không thay đổi. Chưa triển khai source code hoặc chạy kiểm thử hệ thống.

## Activity

    $ Get-ChildItem -File -Recurse -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' -and $_.FullName -ne (Join-Path (Get-Location) 'docs/local/implementation-plan.md') } | Get-FileHash -Algorithm SHA256 | Select-Object Path,Hash | ConvertTo-Json -Compress
    [{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\.gitignore","Hash":"46D4560B15C60A38A1EA0AAE6EAB34CB8BDD0D31E190DEF1A30B6FD3F98D03D2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\AGENTS.md","Hash":"16FB244588D7C55B24CCF4BF9A829A9AABC43C3A2DFDD27E6292FD8251657A50"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\README.md","Hash":"F6B0F49A3B96F4FD625452FFAA17FFD04D12FD36C797F8BB54BB63C7E601E061"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.env.example","Hash":"763CC5A2D0E88FE136E5D1864EBC15E42499C2C34158C99E507C80CD9986ABE0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\requirements.txt","Hash":"77D7D081F98FAC599540194CAF4570D85B33FACC3A477D6F01CDD14D955BA399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\pyvenv.cfg","Hash":"FFC827B3BAE557BB43EB008B55F8BB589EB7549217111C092A15729A813FF1A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\ckzg.cp312-win_amd64.pyd","Hash":"D470EC52E0A3797D232447F5137E695A037E737DF8A52B476621E97575E4E7B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\py.py","Hash":"B71675B5D9845BA0814E9E88767F88DAC3B3CC0D3128DA028BD45EDBB523E871"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pythoncom.py","Hash":"0F83837C03F3E0EF8A0B9533CA0491A50512239B9286E6E495223FE52BF5157B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\PyWin32.chm","Hash":"5FC300B0A685849440CCA067D1047E1845D1A128609DD13A35083A2EA8734D52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.pth","Hash":"E7CD73DF98B91C407DFD96D1F4DD18B7F9A60F29902B92CF5ECE79B6EB637B81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.version.txt","Hash":"A8E207989F99B64C66143363E2D44EF47F878661736351DEF81F4D5D8178B0AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\typing_extensions.py","Hash":"4040CA1A1ECBEE00D1385C12A93084D1C5BD46F0B774F07E5AE7E91C4F55E696"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\_cffi_backend.cp312-win_amd64.pyd","Hash":"9AF5E4F68A41F26B726F2E9424F9D58A4F5666189F6A48BE95F406B257102AEC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\adodbapi.py","Hash":"4F5717C2B086ECDB1B047E17CAA4644BB3D02827CD2DA0E602D9D1E38543081D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\ado_consts.py","Hash":"B17F32031D4228F7876E5D4F9E42BB6B63C14F0C2CFFE0E127F2A1D5AE7CD233"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\apibase.py","Hash":"76A7978497AF857658CDEF11B369D587431244C8EBF255318A30AEFF10875F9E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\is64bit.py","Hash":"28B4C15F34074AC0EC7D2B50BC22FE5F1813830951C49CBB47A9FE7459AABC5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\license.txt","Hash":"5EA2F23C7F00C3006BACF267183E816D8D4B6DC95EA57A4DDB0FF81DE6D8719E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\process_connect_string.py","Hash":"96D129297D86875221C7760ABEC5565423C993A7CE3D472DCD950A0B4AB63058"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\readme.txt","Hash":"59BBC9BE054C0387E5FD90F39FF3EED05D634C0076FBCE36585049758C7D15B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\schema_table.py","Hash":"C3D5AF8608DEBD02B3FAD0A380A688A071AFA04C3E545E6333D99EBAB63B2C8D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\setup.py","Hash":"2B8D5503FD492A5494649525FD02AB1E152F6C5D09479B6555E820EFFFE2D625"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__init__.py","Hash":"E296417B2FD89CFE289F4A96FEE61D2BC18A3DD0CC121B8468CDD4226115BD66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_print.py","Hash":"0E603B186EDB01E32E51186BC7066E494E72B03D142F8A6DFAB08B80E1345146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_table_names.py","Hash":"2DB27C7AF547388BB8C34B6ADBDB4A2607D8D38D52004A18EB758A86B7DE7875"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_read.py","Hash":"5A6F50E3303D1EEBDF5177D8C066F4D39D304BD11E2A189205A545F0005D513E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_write.py","Hash":"89DFF1B87D985AFC36736DADAC22408CFB39812CA67AAE055A8BD2CE3A4B92B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_print.cpython-312.pyc","Hash":"71C6075A59EB0AE51A0F6F914B805463FB14E489A618090EB2C503EFCEFEC8A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_table_names.cpython-312.pyc","Hash":"2EFACA465571067677ACE6625B21CCEDF5DE818F6B018C510F71E8367A648534"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_read.cpython-312.pyc","Hash":"4285170DA5AAFB741C495D783FF6778287F5B03DDFC2C972027A6F324F2B32C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_write.cpython-312.pyc","Hash":"12E44B3DA4A9EA02A035FED8D4DBC511D56037BE3A84077BE0EDBDB1169C5B1D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitest.py","Hash":"678E2F35232EC761DD782CE9484FF6BFE82B499D48ADECAB1796F80EC8570E67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitestconfig.py","Hash":"AAC7232A69EB9318444C54DDE2EC90F95B1880F2C2AF1C4F650F7672C30F2C67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\dbapi20.py","Hash":"1D2386D14D9D2F2F23DEADF234108F832C6231B50A84818B3C745A18853EA4C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\is64bit.py","Hash":"E1C57F6C090638F0A27D16E5E2AC97E90E5882976BAB4C9E86D5962C45D98D3F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\setuptestframework.py","Hash":"F4B59BB95C2E1E86816551008FFDA9AD20CF1FE492C2D639291FCAC30D6914B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\test_adodbapi_dbapi20.py","Hash":"79CB38C04AFD4D8D5A1914EC51EE5AC242AF2EAE8DF11667B50787100B7529A2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\tryconnection.py","Hash":"08B1969773CFB6198C780282631B7FBD4A35F5BA91A3892E3B0698D5169274AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitest.cpython-312.pyc","Hash":"449531371C89FC81DF0CC59DFD3448494D9B5AF993F7CE780AC96E31A0D03CB6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitestconfig.cpython-312.pyc","Hash":"8D2A6847898E210775B3C1CC6AC3BA57A893D8E5436CF354574011749A8511D7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\dbapi20.cpython-312.pyc","Hash":"64DF1B46EE9945EF9FB18E1E791C6091B68B6A84FFA83A673DBB31375D350FC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\is64bit.cpython-312.pyc","Hash":"DDBB94646026F50D7565C6BA5EB0A31257EEA238A9EFDA4EE3ED2ABC9B0A6E10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\setuptestframework.cpython-312.pyc","Hash":"C8E5BBC12C8FF7ACBC4D8640B9D609A63330E824C4558AEB8029FD732FB4290E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\test_adodbapi_dbapi20.cpython-312.pyc","Hash":"EE0A060B5CC1855E416D7DE6410A392992C9C512A68F2E89D93E0AAB8427243C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\tryconnection.cpython-312.pyc","Hash":"3933D526CFE15EAE2406CFDC98595ACFBC80CBFA7327E73296536C1B280C83DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\adodbapi.cpython-312.pyc","Hash":"DDE3D25EEC121CDA1E9B534EC770BA996380AAF00160E1CA1D603921706CD9F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\ado_consts.cpython-312.pyc","Hash":"E28519FDA572E55A834B4BCDAF1E3C47CA66028A9B88C91E333A2AD3C4ACA798"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\apibase.cpython-312.pyc","Hash":"6A7FE7D3C47DD80946EEFE2566CDE25C25E7AD1D2CD482769F6E541027DB6191"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\is64bit.cpython-312.pyc","Hash":"0BAB99C6110081ECB4E78E0C64460F4901CA768623585315DB250FA78D7AC693"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\process_connect_string.cpython-312.pyc","Hash":"517F5E4EB3E467BC6D339F6DF9B63A530AB7FC4BD83937780BD6C82CC0D89020"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\schema_table.cpython-312.pyc","Hash":"26A297EC040FA90311B7C80690B3EA0E9AB23AD78D8A7673BAFC963A48C8F629"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\setup.cpython-312.pyc","Hash":"9CD149FB60420A84776B150E9799E3BF6ACA8E85A6B8B3AFB3942B248FA062F5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\__init__.cpython-312.pyc","Hash":"ECC78AB7ED239BF3D24526054970ECE2D4D2F1B0466D2F242968002B3D617510"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\py.typed","Hash":"01BA4719C80B6FE911B091A7C05124B64EEECE964E09C058EF8F9805DACA546B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_cli.py","Hash":"B54336A70B2822B045D5E74BD75AD6CAA64863D8D8E17A0E17A1AE60DF07565C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_detector.py","Hash":"970F530B18F4D2481B31686F4D939626D64591D566F20A14B5709C37BA0D8A11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_user_agent.py","Hash":"7778A65926EB1B940446B56467CEC97719F8770884697B1CFBFC71759114452B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__init__.py","Hash":"6AC20C68D19AFE68E7616B0F8FAF835B26DC09D45303044DEC99FA32DFB89265"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__main__.py","Hash":"0B6429FED4C63B966F9F17FDD314AA42A7D18573FB3934D574723E40EB5576AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_cli.cpython-312.pyc","Hash":"D749D424F630405C41B6DB3791204650BEF0974E035BC31F64C5628A8933A4A7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_detector.cpython-312.pyc","Hash":"D2EA7F52E09FA19BC30C383A8CE7406B4F29ED04F5C4078AD23E80CB8DBF21DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_user_agent.cpython-312.pyc","Hash":"6360649BA9123A868D7F18C0301E6FAD9455ADBE1044FE4ECFF5058714970505"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__init__.cpython-312.pyc","Hash":"9A03F4CB3D9887E30B37DB057335F2A0823331061F6C98CE9D26F479258CE22F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__main__.cpython-312.pyc","Hash":"24C75CC5DB2F9CCDA445D19247F603B3C99746A83F2856BA6F7F080059DB36C0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\entry_points.txt","Hash":"7D10F7B1C5D1A18C9C87B13EED3F06B2C5DDB74DDE17B782B36DC12545B6A631"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\METADATA","Hash":"349737E4FBB11B582F1C7C45C9D925729D10CAD170704DA816119AD48C5DD98B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\RECORD","Hash":"E0C5229C0F434CCB47DCC5E8D04F3098767946DBBD978FA92334993830A57357"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\WHEEL","Hash":"CCEC20E2307ACD7DA453DD7437E70C6B08E2BC3EAD3BC3445AF135DA37B56D59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\licenses\\LICENSE","Hash":"A4581222EC03661FC20353AE443435936A03D48764583C282F0E31419D3A43EE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\impl.py","Hash":"EB32B7BA4AA27993FE187DEB56CF16AF8DFCB4FBFE63B4F5846802CA02A64BB2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\py.typed","Hash":"E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\types.py","Hash":"FFC2661C58B1E8C78CD5EEE144FEC195E11A1B2F771ACC06B7342FD3AF33298F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\utils.py","Hash":"C051D5F1EA4632A22B0BDA6AA1F4CEE2A968065775E063EF55BE52A5BDB91C92"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\_staggered.py","Hash":"6A3DDC4B01C40D7F3C50C7CEF5B51ABBDB5FAD102CCE18E0F7D76910C8803863"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__init__.py","Hash":"F30FBF99F793EC71AD6DB3C5283821A6BF0E1AC436537FF27D9097027674442B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\impl.cpython-312.pyc","Hash":"44B5FFBA78EE9161DA1F6181C98B6FBD8A170B4A0485C5F4A0559F1AB58DE0BE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\types.cpython-312.pyc","Hash":"5989A93893EB246C6CD659344C62B57F4C26F68633467A23FF243FFA617C9AEB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\utils.cpython-312.pyc","Hash":"F299F1232E935DD717C58588F2DB8F9B02730BDC911B6A3EB02193B8B45A4622"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\_staggered.cpython-312.pyc","Hash":"041A945667A49D34B951A6585FEE160F87F81E6ECA06F6563C27174C8C4BE25E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\__init__.cpython-312.pyc","Hash":"B7B959662B64BC799DBE1676B5E6F98A4073DA52DC887FD4B2B0FB69A7D2D8DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\METADATA","Hash":"E68D1BF48AEC9DCC2767343DEDEC25E12860085CBA180E10BC3D3BDD031602BA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\RECORD","Hash":"0939CBD125F0904D6AE35CA9FD47C8ABA9E9E9B91E850278EF953B375727CDFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\WHEEL","Hash":"10612F4A984562A5CAB36DFE91005EC8DA093F59EB4FC649290A22E69E4360BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\licenses\\LICENSE","Hash":"3B2F81FE21D181C499C59A256C8E1968455D6689D269AA85373BFB6AF41DA3BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\abc.py","Hash":"1218D92A687F41ADCB0F694CD1412958E23FD114C15559AB510934EDEEC30C28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\base_protocol.py","Hash":"88C31EC8C16E99DFF3F101E2E38A813878AF4879ADF394AD89090B183A742C64"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client.py","Hash":"61EAEFF40F0294666A3438C751698B7777B301FE8D43FC569BFA9C9EC33F8787"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_exceptions.py","Hash":"BD33E3AAEF7306266EFCDD78CF488EA7C20F999EB09DC4CC1229698CCD25C1E7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middlewares.py","Hash":"90FE4DF4233340F3063C813275E55488B5132ECC3C565F06AF8A8059876EDEF3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middleware_digest_auth.py","Hash":"A0D6D68F9B0182A420CD058FB7B65AAE2CAC62D858D7D1DA8FA56C588CFE2496"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_proto.py","Hash":"E2245A9166011C6094248F8B2AC2F5F69EEED4E4A1827D0C17F123EFEEB6B9DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_reqrep.py","Hash":"75153BCADC900440FAD5607BAE0B1852A736C17370505F52C9050CBDD39904CA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_ws.py","Hash":"35246F7732AB36B17713C1A82337BA8E20F83A1523F1C5988F828F073796A6FE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\compression_utils.py","Hash":"CC1F2D52B2FABBBDA34BCE79F5EDC6F0FA784036250D8FB7C5231BF08DE0C3FF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\connector.py","Hash":"49CC264EBC7D8DCBBB9181AD65F19EE171FC56765EB195D270DAFA53716055A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\cookiejar.py","Hash":"ED3A0ECC55983443ADFC409020BD0FBF27F33C6D0D79F1DA99358D3BF03877EA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\formdata.py","Hash":"CD1596D8E0D891679A84339DFA1C2B6BEFFF1148B3741D9B7FA8403209022A17"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\hdrs.py","Hash":"E841E8CF3985671A53B28FE892FFB62C2FF5BF832AD3FA4F1FBADEAA8AD022E1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\helpers.py","Hash":"587EF64942A5E4DE725DC6AB95C91E39093312935BF7C0D619DC4517BA8C0448"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http.py","Hash":"0875F116D3972BCE513628D891FA63BE309B2A525CDE120646C08502787CDE19"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_exceptions.py","Hash":"2359F2A29B75B185741AAA56DAB6B8A670A615C3AA3280C2E1D10B821124DA52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_parser.py","Hash":"0F8FF5637605C4EC879330A9785744FC1D50E621E8C36D38D2539D3C0BF97DA6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_websocket.py","Hash":"F2354DB21B6034F4839DA6F40DCD6500EEC716FB53EF2EFD7992A35175FA7B6F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_writer.py","Hash":"C465F010D23C01F118494F1C25D27FCD6AD991635ECB47C149797B5C1BED9E1F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\log.py","Hash":"05B34AC7D7B754C226D31623648D087010684BBC2375E21E49A88913BFAA2B68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\multipart.py","Hash":"C1436DBF370E052BDF3B28481D841DCAB9E8DBF0DB9BFEE8599A33DD1D788234"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload.py","Hash":"E7319CD9FB13C9B451818F3EC8850F3A3B95161BCDFB05E33EDB2268FB4BFD25"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload_streamer.py","Hash":"3C6A892ADFF571AFFB8BAA7552053C8EBA4ED6DA0EB791100D030E2BD2E3B55E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\py.typed","Hash":"B28C3DB284F03FD4FF80401049587B19BF3CE79874E0DC2686CD967BE2518193"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\pytest_plugin.py","Hash":"786851A32D1328D390DE6B5A6E4A68320B74253867543AF8D3A87F93266441EF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\resolver.py","Hash":"898D0E938B565B961BA460A6FAEF1DE47AA616234C9925FD182B9689E7EF0060"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\streams.py","Hash":"14C7F018CEA18A4B83BC0336A07C16E5D3E4B07479A6192893C9B3BDDF43ECB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tcp_helpers.py","Hash":"05269DA9559A0693050D15A785A691F78D4DF4C88367B6DD4EBC6009BD025BE3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\test_utils.py","Hash":"2D44FCF9EB425841CC9C8ABA4200E69573E09280BFCD34D9E32669D8E6CF3D98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tracing.py","Hash":"E26A2435329D5F962EA12AEF5671B80FB5933CCC1EF949581D563142346FE05C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\typedefs.py","Hash":"23E57A4B84FBDDF23FC2425F05888BEE8B44791BD51E649DB24F9860F47A163D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web.py","Hash":"82CCB14523D65778998CF51B391DDD206729D639B696D06D5F090F87DD5CA374"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_app.py","Hash":"D644C9E91255C66ED236F54E08F2D629AFA63F972C64B004415DF31C30B5AA13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_exceptions.py","Hash":"0AC106F3C75020D612169925084FFB6D980BD485631E8CB97654D25501873D14"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_fileresponse.py","Hash":"E6F95FF8E99F805C46E4ED731ABCE4F923D191BB39F22CCB95B425753F831D71"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_log.py","Hash":"949083B19DB1269EC7A92BA28DA4D9CAAC49D283563E1C31244D45546516C165"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_middlewares.py","Hash":"3887E79C21C98119CA8F30E31E873F57335C2EE55FF72F24BF9693CCCD951AF7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_protocol.py","Hash":"64A27FA5D0AE7906D705DD95318601A59908F74B2594D99D5C4AE5BF72E28F80"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_request.py","Hash":"00F9EDDF058F708617A0BC3456B548124F8D57B99C6AB7C5AA162267F942713D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_response.py","Hash":"78AA643C57D0C94B7F41B5E8B4D2E68F63AAAE80D02FB2DD01278384EAF92E74"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_routedef.py","Hash":"558018C3CAF0892A7008B8A081C3995E4063CCF37204AE151E6E209FC97D4076"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_runner.py","Hash":"3C651D66CFDDDAACCCDD39DBEB2090428C5FC2A41916E56BFCD18824166AF4CB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_server.py","Hash":"2DAC13E3B489B8B48862090058BFE1685807EA5572BA80F7CF2153BC16ADBEC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_urldispatcher.py","Hash":"F92C5F98875C2161514E2AB6CCECF148321DD720726C10F3EAE5F1B496B79A62"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_ws.py","Hash":"B75DB90128267F0A01331859C68FDE05E71314C4DDE2D48BA4435E39FD010F35"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\worker.py","Hash":"60AC0E0164F6178C892F6B10A2DA9DD376C6B7534411D35B78BF0B5AFDE20A10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cookie_helpers.py","Hash":"13A1C5CFEDE8D86EB9E5D110AE2EB9379D591EFA8D228C28072CE64943BFD1B5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cparser.pxd","Hash":"69CB3016CC16FD8415D8F7D577E94595CFD705E9B8F926FA5D18171E8A1C30AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_find_header.pxd","Hash":"D067F01423CDDB3C442933B5FCC039B18AB651FCEC1BC91C577693AAFC25CF78"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_headers.pxi","Hash":"9FDC44F2CA263E0F6FB5E8909AC5372056183DE08CFE5912E0445AF512EA3E59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.cp312-win_amd64.pyd","Hash":"9E57D4CAD3B16E6D18444CDE0A6D03D12AB3CF1DB4B113EC1D941676555C4A86"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.pyx","Hash":"6E63B556CC67300E6B21336F85C0D8D5210F714D459941D8725C850C35F82393"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.cp312-win_amd64.pyd","Hash":"B10CC875FF572EBA927EC4DAE177B479906983856CA978CE327AD93F5401A9DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.pyx","Hash":"16686A44BBFEAB2BCBD8126F570935DBC545AB060C6F56F5BC72CF0ADDDAC170"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\__init__.py","Hash":"7DDD3DA8369592DBD4A04D9ADA4629CE54D38779FC05ECEF6CBEEB7A3E26D46E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\helpers.py","Hash":"94C0DBA6265E7E61D318DC63A5EE8AD3D665174E3C2B1CDC3AF6E1F9962ABE0D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.cp312-win_amd64.pyd","Hash":"7D9E6A8259D16DFEE829D40B491646D19774D1FC3C6D72E308EF152B375691C6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pxd","Hash":"B01999D409B29BD916E067BC963D5F2D9EE63CFC9AE0BCCB769910131417BF93"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pyx","Hash":"0478CEB55D0ED30EF1A7DA742CD003449BC69A07CF9FDB06789BD2B347CBFFFE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\models.py","Hash":"8092EC93191429A91816C54C76339C9528EDE35AD059108BE117D107FC26C0ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN
    ... command output truncated for persistence ...
    les\\zod\\v4\\locales\\no.js","Hash":"F358E5586940350EE25A05DB184565D23EB1C66903E182EBEC812172F31CB55A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.cjs","Hash":"4608FAA8ED3D006312A7A6D7104765B111E32150138C388795327C69C5E79314"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.js","Hash":"66ED8C3CE00B2E9971ED5A17F002937405D8CDFEB399EBE012DB9D2317F42146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.cjs","Hash":"9C369C4AB4F89DF3339DAE388E2BB2EDB7E72A4842B780890DD5CE733AF53A42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.js","Hash":"B7F82CF9F747785BEEEC05CD31D3D7493C52BD3647598924141568F148C07222"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.cjs","Hash":"B328AA16B991681BC0538E1034AF3D61704434F5F10FA2D3509456314CB3C460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.js","Hash":"1C15B81FCCE0CDC59DBCCA18DF5C4ECF4E176FC3FB7668207B9BA54DF43CCE46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.cjs","Hash":"8F91C3DDD94D52EC29708A2EFA4F6D0DFBC4ECD856708ECA843C0BAE031687F1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.js","Hash":"ABC52DB767B9DD938954776728EA7480CDCAB569A5A17664F60E5A2C1D63E60B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.cjs","Hash":"6AF7063F00EDE92BF48760FDE31B1FA61506BE18254E38E2AE6FCF7AAB997D89"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.js","Hash":"93A820F60D571607BF34B69198F5B24617475584C0B22C0F8D160FCDEF096A46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.cjs","Hash":"49F3E5315B019A14CD429729C81CAC5DE6996888AC1D9954219B15757177970E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.js","Hash":"54751D2866171C9C7CE1A72868DEC09EFA54D1B2B67401767594C5B360ACA38A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.cjs","Hash":"6CC82A211A5A72040148CFD929E1EC846FB1EA6C57388C7BF10AAE7F16F4D3A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.js","Hash":"40A019B53BD1684FD4B750DB87021520DD5D710F714010C0A594E5BCF5787478"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.cjs","Hash":"1CA6C89C6D63A2B8D22402F415CF99B153660F3986DD8A573F7F91BA1A28ACCA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.js","Hash":"AE7C49242E70149434C9051DD00209AFBD517D98BA54C13692371A5340B616DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.cjs","Hash":"F987D45D2948B9C1ECC666CBEC7F2470DABBD58A507391820FFD38F70C9DCE0C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.js","Hash":"490CA48F8AAE3AED660758B32856D49A9FC5C7E255DAD220E75ABAEF8C35140B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.cjs","Hash":"C637D45FD8DF36D8AFB549ADEB217085255CDC2FECC8DAC348A50786C73099BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.js","Hash":"448F36996BB0D159489B34AD7D86DF03E520A13E43B1C98EA2FB18D7ED4A3C95"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.cjs","Hash":"CEFEACA1216517FB545069408F4DF6861BE08DF745882360B6EA07F882B87A98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.js","Hash":"8B6E1BC033FDAEFB1ACFC7EDF88C9F53C3A50CC892066EFFDAB306103E994D42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.cjs","Hash":"8F8D44284F22935F9941DC5F242892C22A33CCCE8D6CEC0AF6FD379EAEB3282B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.js","Hash":"9A5C9A3B18B8CCDED28D66033575B22D823DF17A7AFA8BB9A733F31FE071462F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.cjs","Hash":"CE34BFCF9BE95CA74BF5034D45F957F291A5705997067A11D76740E6786438F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.js","Hash":"913CC4962DDF5CB54ED694D04B7008493EF401D3333B26426B32F4890712574E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.cjs","Hash":"CF158CDBCA312AF9F2B879F78B09EBE189FABC272E67DBDE59ACD790DA883DAC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.js","Hash":"445ABFED18C5A9D79143B02C9CF9C171B41FB5DFF8FFC2CB59B7AEF7203E5A7F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.cjs","Hash":"E3343BC4BEC8B59AA1CB5EA270D38D816F2AC41A05CD9F9222A4567BC919A4D4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.js","Hash":"BCA07607A27F518F19877DD9C2235FADA9C73EB56896F0F6E274781FAB71D64E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.cjs","Hash":"0565126E33D30FD26046FD5399FE6293E8827FA846C3A7FF414E4E63ACBFBF0A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.ts","Hash":"6484B25A0DE66353FF65D498318289E1EE89515BD6105C73D64DDDFFF8835699"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.js","Hash":"9391169FFBC72F777A83230B6FFCC3F4CF46AB5945EC540DE9EF4609DCA1F4CC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.cjs","Hash":"B8483F06866654D53B689B0540492E2424CB4A128922781084365FE52ED443AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.js","Hash":"1E59BA41296AEB5B6142A6E5ED84712931E33E54AB0B9AE5D83FAF436FC3D968"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.cjs","Hash":"7D5C4E0FC0703E269FD2C98087187535D96D705BE0F5B53B7B8CB403CF8D5843"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.js","Hash":"D37ED2C93408E0A6B6E1CD290117A6F0E9D7B2C83509CD34B502E1DD94899C87"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.cjs","Hash":"5694B9FD46B14F8645E241714B31B0AD1F06ED63122344906AA07C568E012BD3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.js","Hash":"2CBE07635B03064FFAD0BFCC98D2D570F3264B9CD3E22BBD5C160CD0343F7872"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.cjs","Hash":"3019737524157CEC5925E8D7886DE8BD67AC21F923A1762505064DC93EBED177"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.js","Hash":"15939ADAF263E0869C602D4B34C206178A235B8BEC11C8207CCD3FA50DE3A141"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.cjs","Hash":"8AB657A1E641ACC9F57B886B7B2ED47A96ED9A7677426A3047F14EDEC5041BB8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.js","Hash":"88B33F6527C1A2FAAF159568330CF727C448DC468EAC72142A6FB24F8714AC1E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.cjs","Hash":"1CB0D539C55DD7DEF2507F008879542FAF121A4E2D0EDEF87A8A9698A9A36517"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.js","Hash":"8FC02F2BD4D92F46B24B8D82DA0EE95C962FC80C14DD7DD469500E14DE08D320"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.cjs","Hash":"D538244C13F88F72AA9B540F324590F546CE5649CC4540C9A439CB6B126384C7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.js","Hash":"01D9B119E318D8B9F1A8FA720D06424457429425A61D0730984B750E6A5EDF7D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.cjs","Hash":"EE96B7E28FC2182E1339E99AD95F6080B94645CDC187FE3F5FBB01BF9CD2A589"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.cts","Hash":"54EBE0B8BA6CC79583D3EB3C4953768C8936A7084811F9E52D68518FB8AA0712"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.ts","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.js","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.cjs","Hash":"41171FB2495686F645DCCB177AE5F6462965D073C039EBB3DF7D9B3C990BC6C2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.cts","Hash":"D50434C282F9E0CFE9D728F6E7A12988BFC6DE7BE655F40AD44D6BEE6F9FE9A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.ts","Hash":"DDBF61F8FB60C82085677C1EA3393C534F3885F61FF7EBB4559575A03F82A4CF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.js","Hash":"52D5C50A16FF2A4A6C1615CF6933BE996C2FC20C7A7CC42221AB00A56A1072A4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.cjs","Hash":"FB888413040C7FB36BDA2DA5B9BF7099934C8A08018A4A1DFF7D9AF3DDA3DFFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.cts","Hash":"92FB16AB5734BBA32A01CC9E89FA31CB8E3950FD319B9833461F971AAD6FB46C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.ts","Hash":"8662AB9738E720AA98B8A5879937384AC8B18BD869F638B9BB2331134E79014C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.js","Hash":"DD49D549AE82EF175A20A0E6398770CD4968D3DC713DA67CA3DD3EC94B869458"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.cjs","Hash":"892311C6152CE5335814D29CFF1453A517A44BEF13696E11FB8B030775EF8C11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.cts","Hash":"7193693206753A2F92EBDC425C727E8A24FB41AE95D9110C2831EA6AD95458BC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.ts","Hash":"1F9D305373B472DE09EBE9D1734CF01ED5C1E83FE8DEE737759342CB0FA57FA8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.js","Hash":"AB008C757DB2D32840BDFC270AD433010D8A71EAC5C2DCE9A7509DCEE087CD68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.cjs","Hash":"55796BD10E089338C913B0F62E96C2C8CE05691A780997109B11BEABDBB5EE81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.cts","Hash":"8D48E5AE9380F13706B6791D3D0F8791F1234EF95E272EB9A3984DC34CB26A54"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.ts","Hash":"4AAAB6CF43AE5F4A414F9ED1C7133EAE08663CA7C58D5783662E0F0EEED24AEE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.js","Hash":"161B1B012A5354AD990F4BA6181835D4A186D79055DF35A5004036F83C17F66B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.cjs","Hash":"429B861F1D159FE1FDBB977ED4FBCA5C11641D4DF45D80D453768F8B0E710786"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.cts","Hash":"0F29E474BA3555DD52AD61783DC6277683DD19C36473589D6FE2D29E06D99F5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.ts","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.js","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.cjs","Hash":"9B8F6E3AE34DD9035DC7C4023DED84C655236121C32A66DF3739DC28240EC460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.cts","Hash":"17A9A3FE407D0E6BFC00F7E480E6090EFD455CD1CE4204572543D0492D17A721"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.ts","Hash":"3F2F3B037CD2BA39395AA6628FB616F4642AE8CBAB3B0F9EF786213745538658"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.js","Hash":"24ACF58A401645BAAAB9846987E5387CDF7C9E659E2E0AA3B3B6B8AC5555A5ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.cjs","Hash":"7D8217F1F00486D3EF62F12BF425C09ADA8906A99D47EE19D2361C7CB78D45B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.cts","Hash":"E2F75D2A4398AB938E6ACF260AA309EE3C8E1BECB1E543611D158403A83B0264"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.ts","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.js","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.cjs","Hash":"06FC34C10FB14CB50B09C525822886593FD501D9D9E964DEC8F2DFC67C58F399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.cts","Hash":"E954D72F6CB37823E76F2D38FB3A754AD5F7EE8848911C6503D797C3479CCC8A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.ts","Hash":"47DEEBF947C136A77A88AFB2E1D45B538C1050D12299C2860BD93178EB074A68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.js","Hash":"5614339BBEC6B9BE13ED1809E1215FE44D78E99F5F0EEE848C0BB3B25DC1C9B6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.cjs","Hash":"7C8D8F6E8B841A620BB49DE3D58BD1E97D0E8AACFA1F051747D7AE47B893E857"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.cts","Hash":"067A4A6299BFB7102F10533628B365F3C30C3B6C31ACE63AA986FFAB057990C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.ts","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.js","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\LICENSE","Hash":"03CC9A630489A2544B799548A0E8B134F382FE09FA06DC22B339091B28B8F4A8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\package.json","Hash":"14BD31FDB08C61E75573C0B8360D5CA15D80FC7B2B59BE02F5768A14195C7DA9"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.md","Hash":"35F95EFD74F17E67D7994536EDFE7CC199262E300636E27C0CE9CFF933F8BC13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.v3.md","Hash":"9F9B4F1BBF4F88E865202476B5764D643A033359381D2C1D383E8B95EE9C0C07"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.mts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.ts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js","Hash":"CF39189063FD7FB19F7A102DF82F8AFEAEC64F62569F2A641CB930D2D9209136"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js.map","Hash":"AF64523B5367E535446CAF736C2D0449C2083BA5446823C0D7C1BC6E5F87663A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs","Hash":"844B87D16CAC9C3064C55C9131624B45C4073AF417528A8944DEBDE591AB2C43"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs.map","Hash":"B4D20A64777F32B7E54E4355B9A4A995837B69D234DDDBDFDED68FC13D326F28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.mts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.ts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js","Hash":"64BB2E472ED404426167036115CA64FAFB7751EA8487676FA33FC6A8F9042578"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js.map","Hash":"09D6894315D3EB88A35BFC8465233B102B1E8B511F938C5AB16BBF77691EF188"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs","Hash":"FA4C302ED72ACE7A2D5189204AD156A3BBC24274C1C23ED9573D30874A24A4E6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs.map","Hash":"3839BC5EBCF7EA8D3BF09B18778F9CC24C176BEEBEFEA53817D1A221900B8231"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\favicon.svg","Hash":"61BC9A161DE58248288E6905425D7180F0624C2865007B97D763FDAC12043A66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\icons.svg","Hash":"7CA2D67C9C3AEBF50CDC8709EE8AACF8CDB8CC7EA6325EA94939CAEF5DA1C53D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.css","Hash":"C2571CE7245629994B8ADC84F6C48E1920F047A4E7E29C89A4AEB51EEB1B5433"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.jsx","Hash":"0D444E6C03ED0D789EEF3BD62EA3E608B45ECE7F33D7FB5072520B97504FA4A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\index.css","Hash":"BB7BD2803D47660E0C691A311C99E04126653B6AD77BDD24D6A5151352FCD852"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\main.jsx","Hash":"AE81F1C01F2C8018A1BA5CF73171921C8982D90B049BB6B039EA82F8E1DEC958"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\hero.png","Hash":"881FFBCAAFC212E49ADDAD08846A5B82761355FA20624253AF3477BA33262C5C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\react.svg","Hash":"35EF61ED53B323AE94A16A8EC659B3D0AF3880698791133F23B084085AB1C2E5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\vite.svg","Hash":"2F1F6C6F90A0EF7422CBB4CFAFCD8AD329C507A18AFDC34CC21FA72179B9C54A"}]
    ✓ • 4m 27s

## Activity

    $ Get-ChildItem -File -Recurse -Force | Where-Object { $_.FullName -notmatch '[\\/]\.git[\\/]' } | Get-FileHash -Algorithm SHA256 | Select-Object Path,Hash | ConvertTo-Json -Compress
    [{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\.gitignore","Hash":"46D4560B15C60A38A1EA0AAE6EAB34CB8BDD0D31E190DEF1A30B6FD3F98D03D2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\AGENTS.md","Hash":"16FB244588D7C55B24CCF4BF9A829A9AABC43C3A2DFDD27E6292FD8251657A50"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\README.md","Hash":"F6B0F49A3B96F4FD625452FFAA17FFD04D12FD36C797F8BB54BB63C7E601E061"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.env.example","Hash":"763CC5A2D0E88FE136E5D1864EBC15E42499C2C34158C99E507C80CD9986ABE0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\requirements.txt","Hash":"77D7D081F98FAC599540194CAF4570D85B33FACC3A477D6F01CDD14D955BA399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\pyvenv.cfg","Hash":"FFC827B3BAE557BB43EB008B55F8BB589EB7549217111C092A15729A813FF1A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\ckzg.cp312-win_amd64.pyd","Hash":"D470EC52E0A3797D232447F5137E695A037E737DF8A52B476621E97575E4E7B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\py.py","Hash":"B71675B5D9845BA0814E9E88767F88DAC3B3CC0D3128DA028BD45EDBB523E871"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pythoncom.py","Hash":"0F83837C03F3E0EF8A0B9533CA0491A50512239B9286E6E495223FE52BF5157B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\PyWin32.chm","Hash":"5FC300B0A685849440CCA067D1047E1845D1A128609DD13A35083A2EA8734D52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.pth","Hash":"E7CD73DF98B91C407DFD96D1F4DD18B7F9A60F29902B92CF5ECE79B6EB637B81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\pywin32.version.txt","Hash":"A8E207989F99B64C66143363E2D44EF47F878661736351DEF81F4D5D8178B0AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\typing_extensions.py","Hash":"4040CA1A1ECBEE00D1385C12A93084D1C5BD46F0B774F07E5AE7E91C4F55E696"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\_cffi_backend.cp312-win_amd64.pyd","Hash":"9AF5E4F68A41F26B726F2E9424F9D58A4F5666189F6A48BE95F406B257102AEC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\adodbapi.py","Hash":"4F5717C2B086ECDB1B047E17CAA4644BB3D02827CD2DA0E602D9D1E38543081D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\ado_consts.py","Hash":"B17F32031D4228F7876E5D4F9E42BB6B63C14F0C2CFFE0E127F2A1D5AE7CD233"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\apibase.py","Hash":"76A7978497AF857658CDEF11B369D587431244C8EBF255318A30AEFF10875F9E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\is64bit.py","Hash":"28B4C15F34074AC0EC7D2B50BC22FE5F1813830951C49CBB47A9FE7459AABC5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\license.txt","Hash":"5EA2F23C7F00C3006BACF267183E816D8D4B6DC95EA57A4DDB0FF81DE6D8719E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\process_connect_string.py","Hash":"96D129297D86875221C7760ABEC5565423C993A7CE3D472DCD950A0B4AB63058"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\readme.txt","Hash":"59BBC9BE054C0387E5FD90F39FF3EED05D634C0076FBCE36585049758C7D15B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\schema_table.py","Hash":"C3D5AF8608DEBD02B3FAD0A380A688A071AFA04C3E545E6333D99EBAB63B2C8D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\setup.py","Hash":"2B8D5503FD492A5494649525FD02AB1E152F6C5D09479B6555E820EFFFE2D625"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__init__.py","Hash":"E296417B2FD89CFE289F4A96FEE61D2BC18A3DD0CC121B8468CDD4226115BD66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_print.py","Hash":"0E603B186EDB01E32E51186BC7066E494E72B03D142F8A6DFAB08B80E1345146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\db_table_names.py","Hash":"2DB27C7AF547388BB8C34B6ADBDB4A2607D8D38D52004A18EB758A86B7DE7875"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_read.py","Hash":"5A6F50E3303D1EEBDF5177D8C066F4D39D304BD11E2A189205A545F0005D513E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\xls_write.py","Hash":"89DFF1B87D985AFC36736DADAC22408CFB39812CA67AAE055A8BD2CE3A4B92B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_print.cpython-312.pyc","Hash":"71C6075A59EB0AE51A0F6F914B805463FB14E489A618090EB2C503EFCEFEC8A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\db_table_names.cpython-312.pyc","Hash":"2EFACA465571067677ACE6625B21CCEDF5DE818F6B018C510F71E8367A648534"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_read.cpython-312.pyc","Hash":"4285170DA5AAFB741C495D783FF6778287F5B03DDFC2C972027A6F324F2B32C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\examples\\__pycache__\\xls_write.cpython-312.pyc","Hash":"12E44B3DA4A9EA02A035FED8D4DBC511D56037BE3A84077BE0EDBDB1169C5B1D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitest.py","Hash":"678E2F35232EC761DD782CE9484FF6BFE82B499D48ADECAB1796F80EC8570E67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\adodbapitestconfig.py","Hash":"AAC7232A69EB9318444C54DDE2EC90F95B1880F2C2AF1C4F650F7672C30F2C67"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\dbapi20.py","Hash":"1D2386D14D9D2F2F23DEADF234108F832C6231B50A84818B3C745A18853EA4C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\is64bit.py","Hash":"E1C57F6C090638F0A27D16E5E2AC97E90E5882976BAB4C9E86D5962C45D98D3F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\setuptestframework.py","Hash":"F4B59BB95C2E1E86816551008FFDA9AD20CF1FE492C2D639291FCAC30D6914B0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\test_adodbapi_dbapi20.py","Hash":"79CB38C04AFD4D8D5A1914EC51EE5AC242AF2EAE8DF11667B50787100B7529A2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\tryconnection.py","Hash":"08B1969773CFB6198C780282631B7FBD4A35F5BA91A3892E3B0698D5169274AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitest.cpython-312.pyc","Hash":"449531371C89FC81DF0CC59DFD3448494D9B5AF993F7CE780AC96E31A0D03CB6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\adodbapitestconfig.cpython-312.pyc","Hash":"8D2A6847898E210775B3C1CC6AC3BA57A893D8E5436CF354574011749A8511D7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\dbapi20.cpython-312.pyc","Hash":"64DF1B46EE9945EF9FB18E1E791C6091B68B6A84FFA83A673DBB31375D350FC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\is64bit.cpython-312.pyc","Hash":"DDBB94646026F50D7565C6BA5EB0A31257EEA238A9EFDA4EE3ED2ABC9B0A6E10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\setuptestframework.cpython-312.pyc","Hash":"C8E5BBC12C8FF7ACBC4D8640B9D609A63330E824C4558AEB8029FD732FB4290E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\test_adodbapi_dbapi20.cpython-312.pyc","Hash":"EE0A060B5CC1855E416D7DE6410A392992C9C512A68F2E89D93E0AAB8427243C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\test\\__pycache__\\tryconnection.cpython-312.pyc","Hash":"3933D526CFE15EAE2406CFDC98595ACFBC80CBFA7327E73296536C1B280C83DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\adodbapi.cpython-312.pyc","Hash":"DDE3D25EEC121CDA1E9B534EC770BA996380AAF00160E1CA1D603921706CD9F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\ado_consts.cpython-312.pyc","Hash":"E28519FDA572E55A834B4BCDAF1E3C47CA66028A9B88C91E333A2AD3C4ACA798"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\apibase.cpython-312.pyc","Hash":"6A7FE7D3C47DD80946EEFE2566CDE25C25E7AD1D2CD482769F6E541027DB6191"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\is64bit.cpython-312.pyc","Hash":"0BAB99C6110081ECB4E78E0C64460F4901CA768623585315DB250FA78D7AC693"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\process_connect_string.cpython-312.pyc","Hash":"517F5E4EB3E467BC6D339F6DF9B63A530AB7FC4BD83937780BD6C82CC0D89020"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\schema_table.cpython-312.pyc","Hash":"26A297EC040FA90311B7C80690B3EA0E9AB23AD78D8A7673BAFC963A48C8F629"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\setup.cpython-312.pyc","Hash":"9CD149FB60420A84776B150E9799E3BF6ACA8E85A6B8B3AFB3942B248FA062F5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\adodbapi\\__pycache__\\__init__.cpython-312.pyc","Hash":"ECC78AB7ED239BF3D24526054970ECE2D4D2F1B0466D2F242968002B3D617510"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\py.typed","Hash":"01BA4719C80B6FE911B091A7C05124B64EEECE964E09C058EF8F9805DACA546B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_cli.py","Hash":"B54336A70B2822B045D5E74BD75AD6CAA64863D8D8E17A0E17A1AE60DF07565C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_detector.py","Hash":"970F530B18F4D2481B31686F4D939626D64591D566F20A14B5709C37BA0D8A11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\_user_agent.py","Hash":"7778A65926EB1B940446B56467CEC97719F8770884697B1CFBFC71759114452B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__init__.py","Hash":"6AC20C68D19AFE68E7616B0F8FAF835B26DC09D45303044DEC99FA32DFB89265"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__main__.py","Hash":"0B6429FED4C63B966F9F17FDD314AA42A7D18573FB3934D574723E40EB5576AF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_cli.cpython-312.pyc","Hash":"D749D424F630405C41B6DB3791204650BEF0974E035BC31F64C5628A8933A4A7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_detector.cpython-312.pyc","Hash":"D2EA7F52E09FA19BC30C383A8CE7406B4F29ED04F5C4078AD23E80CB8DBF21DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\_user_agent.cpython-312.pyc","Hash":"6360649BA9123A868D7F18C0301E6FAD9455ADBE1044FE4ECFF5058714970505"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__init__.cpython-312.pyc","Hash":"9A03F4CB3D9887E30B37DB057335F2A0823331061F6C98CE9D26F479258CE22F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector\\__pycache__\\__main__.cpython-312.pyc","Hash":"24C75CC5DB2F9CCDA445D19247F603B3C99746A83F2856BA6F7F080059DB36C0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\entry_points.txt","Hash":"7D10F7B1C5D1A18C9C87B13EED3F06B2C5DDB74DDE17B782B36DC12545B6A631"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\METADATA","Hash":"349737E4FBB11B582F1C7C45C9D925729D10CAD170704DA816119AD48C5DD98B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\RECORD","Hash":"E0C5229C0F434CCB47DCC5E8D04F3098767946DBBD978FA92334993830A57357"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\WHEEL","Hash":"CCEC20E2307ACD7DA453DD7437E70C6B08E2BC3EAD3BC3445AF135DA37B56D59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\agent_detector-2.0.0.dist-info\\licenses\\LICENSE","Hash":"A4581222EC03661FC20353AE443435936A03D48764583C282F0E31419D3A43EE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\impl.py","Hash":"EB32B7BA4AA27993FE187DEB56CF16AF8DFCB4FBFE63B4F5846802CA02A64BB2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\py.typed","Hash":"E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\types.py","Hash":"FFC2661C58B1E8C78CD5EEE144FEC195E11A1B2F771ACC06B7342FD3AF33298F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\utils.py","Hash":"C051D5F1EA4632A22B0BDA6AA1F4CEE2A968065775E063EF55BE52A5BDB91C92"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\_staggered.py","Hash":"6A3DDC4B01C40D7F3C50C7CEF5B51ABBDB5FAD102CCE18E0F7D76910C8803863"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__init__.py","Hash":"F30FBF99F793EC71AD6DB3C5283821A6BF0E1AC436537FF27D9097027674442B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\impl.cpython-312.pyc","Hash":"44B5FFBA78EE9161DA1F6181C98B6FBD8A170B4A0485C5F4A0559F1AB58DE0BE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\types.cpython-312.pyc","Hash":"5989A93893EB246C6CD659344C62B57F4C26F68633467A23FF243FFA617C9AEB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\utils.cpython-312.pyc","Hash":"F299F1232E935DD717C58588F2DB8F9B02730BDC911B6A3EB02193B8B45A4622"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\_staggered.cpython-312.pyc","Hash":"041A945667A49D34B951A6585FEE160F87F81E6ECA06F6563C27174C8C4BE25E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs\\__pycache__\\__init__.cpython-312.pyc","Hash":"B7B959662B64BC799DBE1676B5E6F98A4073DA52DC887FD4B2B0FB69A7D2D8DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\INSTALLER","Hash":"CEEBAE7B8927A3227E5303CF5E0F1F7B34BB542AD7250AC03FBCDE36EC2F1508"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\METADATA","Hash":"E68D1BF48AEC9DCC2767343DEDEC25E12860085CBA180E10BC3D3BDD031602BA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\RECORD","Hash":"0939CBD125F0904D6AE35CA9FD47C8ABA9E9E9B91E850278EF953B375727CDFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\WHEEL","Hash":"10612F4A984562A5CAB36DFE91005EC8DA093F59EB4FC649290A22E69E4360BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohappyeyeballs-2.7.1.dist-info\\licenses\\LICENSE","Hash":"3B2F81FE21D181C499C59A256C8E1968455D6689D269AA85373BFB6AF41DA3BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\abc.py","Hash":"1218D92A687F41ADCB0F694CD1412958E23FD114C15559AB510934EDEEC30C28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\base_protocol.py","Hash":"88C31EC8C16E99DFF3F101E2E38A813878AF4879ADF394AD89090B183A742C64"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client.py","Hash":"61EAEFF40F0294666A3438C751698B7777B301FE8D43FC569BFA9C9EC33F8787"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_exceptions.py","Hash":"BD33E3AAEF7306266EFCDD78CF488EA7C20F999EB09DC4CC1229698CCD25C1E7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middlewares.py","Hash":"90FE4DF4233340F3063C813275E55488B5132ECC3C565F06AF8A8059876EDEF3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_middleware_digest_auth.py","Hash":"A0D6D68F9B0182A420CD058FB7B65AAE2CAC62D858D7D1DA8FA56C588CFE2496"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_proto.py","Hash":"E2245A9166011C6094248F8B2AC2F5F69EEED4E4A1827D0C17F123EFEEB6B9DF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_reqrep.py","Hash":"75153BCADC900440FAD5607BAE0B1852A736C17370505F52C9050CBDD39904CA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\client_ws.py","Hash":"35246F7732AB36B17713C1A82337BA8E20F83A1523F1C5988F828F073796A6FE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\compression_utils.py","Hash":"CC1F2D52B2FABBBDA34BCE79F5EDC6F0FA784036250D8FB7C5231BF08DE0C3FF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\connector.py","Hash":"49CC264EBC7D8DCBBB9181AD65F19EE171FC56765EB195D270DAFA53716055A1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\cookiejar.py","Hash":"ED3A0ECC55983443ADFC409020BD0FBF27F33C6D0D79F1DA99358D3BF03877EA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\formdata.py","Hash":"CD1596D8E0D891679A84339DFA1C2B6BEFFF1148B3741D9B7FA8403209022A17"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\hdrs.py","Hash":"E841E8CF3985671A53B28FE892FFB62C2FF5BF832AD3FA4F1FBADEAA8AD022E1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\helpers.py","Hash":"587EF64942A5E4DE725DC6AB95C91E39093312935BF7C0D619DC4517BA8C0448"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http.py","Hash":"0875F116D3972BCE513628D891FA63BE309B2A525CDE120646C08502787CDE19"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_exceptions.py","Hash":"2359F2A29B75B185741AAA56DAB6B8A670A615C3AA3280C2E1D10B821124DA52"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_parser.py","Hash":"0F8FF5637605C4EC879330A9785744FC1D50E621E8C36D38D2539D3C0BF97DA6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_websocket.py","Hash":"F2354DB21B6034F4839DA6F40DCD6500EEC716FB53EF2EFD7992A35175FA7B6F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\http_writer.py","Hash":"C465F010D23C01F118494F1C25D27FCD6AD991635ECB47C149797B5C1BED9E1F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\log.py","Hash":"05B34AC7D7B754C226D31623648D087010684BBC2375E21E49A88913BFAA2B68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\multipart.py","Hash":"C1436DBF370E052BDF3B28481D841DCAB9E8DBF0DB9BFEE8599A33DD1D788234"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload.py","Hash":"E7319CD9FB13C9B451818F3EC8850F3A3B95161BCDFB05E33EDB2268FB4BFD25"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\payload_streamer.py","Hash":"3C6A892ADFF571AFFB8BAA7552053C8EBA4ED6DA0EB791100D030E2BD2E3B55E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\py.typed","Hash":"B28C3DB284F03FD4FF80401049587B19BF3CE79874E0DC2686CD967BE2518193"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\pytest_plugin.py","Hash":"786851A32D1328D390DE6B5A6E4A68320B74253867543AF8D3A87F93266441EF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\resolver.py","Hash":"898D0E938B565B961BA460A6FAEF1DE47AA616234C9925FD182B9689E7EF0060"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\streams.py","Hash":"14C7F018CEA18A4B83BC0336A07C16E5D3E4B07479A6192893C9B3BDDF43ECB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tcp_helpers.py","Hash":"05269DA9559A0693050D15A785A691F78D4DF4C88367B6DD4EBC6009BD025BE3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\test_utils.py","Hash":"2D44FCF9EB425841CC9C8ABA4200E69573E09280BFCD34D9E32669D8E6CF3D98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\tracing.py","Hash":"E26A2435329D5F962EA12AEF5671B80FB5933CCC1EF949581D563142346FE05C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\typedefs.py","Hash":"23E57A4B84FBDDF23FC2425F05888BEE8B44791BD51E649DB24F9860F47A163D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web.py","Hash":"82CCB14523D65778998CF51B391DDD206729D639B696D06D5F090F87DD5CA374"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_app.py","Hash":"D644C9E91255C66ED236F54E08F2D629AFA63F972C64B004415DF31C30B5AA13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_exceptions.py","Hash":"0AC106F3C75020D612169925084FFB6D980BD485631E8CB97654D25501873D14"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_fileresponse.py","Hash":"E6F95FF8E99F805C46E4ED731ABCE4F923D191BB39F22CCB95B425753F831D71"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_log.py","Hash":"949083B19DB1269EC7A92BA28DA4D9CAAC49D283563E1C31244D45546516C165"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_middlewares.py","Hash":"3887E79C21C98119CA8F30E31E873F57335C2EE55FF72F24BF9693CCCD951AF7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_protocol.py","Hash":"64A27FA5D0AE7906D705DD95318601A59908F74B2594D99D5C4AE5BF72E28F80"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_request.py","Hash":"00F9EDDF058F708617A0BC3456B548124F8D57B99C6AB7C5AA162267F942713D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_response.py","Hash":"78AA643C57D0C94B7F41B5E8B4D2E68F63AAAE80D02FB2DD01278384EAF92E74"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_routedef.py","Hash":"558018C3CAF0892A7008B8A081C3995E4063CCF37204AE151E6E209FC97D4076"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_runner.py","Hash":"3C651D66CFDDDAACCCDD39DBEB2090428C5FC2A41916E56BFCD18824166AF4CB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_server.py","Hash":"2DAC13E3B489B8B48862090058BFE1685807EA5572BA80F7CF2153BC16ADBEC1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_urldispatcher.py","Hash":"F92C5F98875C2161514E2AB6CCECF148321DD720726C10F3EAE5F1B496B79A62"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\web_ws.py","Hash":"B75DB90128267F0A01331859C68FDE05E71314C4DDE2D48BA4435E39FD010F35"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\worker.py","Hash":"60AC0E0164F6178C892F6B10A2DA9DD376C6B7534411D35B78BF0B5AFDE20A10"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cookie_helpers.py","Hash":"13A1C5CFEDE8D86EB9E5D110AE2EB9379D591EFA8D228C28072CE64943BFD1B5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_cparser.pxd","Hash":"69CB3016CC16FD8415D8F7D577E94595CFD705E9B8F926FA5D18171E8A1C30AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_find_header.pxd","Hash":"D067F01423CDDB3C442933B5FCC039B18AB651FCEC1BC91C577693AAFC25CF78"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_headers.pxi","Hash":"9FDC44F2CA263E0F6FB5E8909AC5372056183DE08CFE5912E0445AF512EA3E59"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.cp312-win_amd64.pyd","Hash":"9E57D4CAD3B16E6D18444CDE0A6D03D12AB3CF1DB4B113EC1D941676555C4A86"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_parser.pyx","Hash":"6E63B556CC67300E6B21336F85C0D8D5210F714D459941D8725C850C35F82393"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.cp312-win_amd64.pyd","Hash":"B10CC875FF572EBA927EC4DAE177B479906983856CA978CE327AD93F5401A9DB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_http_writer.pyx","Hash":"16686A44BBFEAB2BCBD8126F570935DBC545AB060C6F56F5BC72CF0ADDDAC170"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\__init__.py","Hash":"7DDD3DA8369592DBD4A04D9ADA4629CE54D38779FC05ECEF6CBEEB7A3E26D46E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\helpers.py","Hash":"94C0DBA6265E7E61D318DC63A5EE8AD3D665174E3C2B1CDC3AF6E1F9962ABE0D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.cp312-win_amd64.pyd","Hash":"7D9E6A8259D16DFEE829D40B491646D19774D1FC3C6D72E308EF152B375691C6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pxd","Hash":"B01999D409B29BD916E067BC963D5F2D9EE63CFC9AE0BCCB769910131417BF93"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\mask.pyx","Hash":"0478CEB55D0ED30EF1A7DA742CD003449BC69A07CF9FDB06789BD2B347CBFFFE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\backend\\.venv\\Lib\\site-packages\\aiohttp\\_websocket\\models.py","Hash":"8092EC93191429A91816C54C76339C9528EDE35AD059108BE117D107FC26C0ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN
    ... command output truncated for persistence ...
    les\\zod\\v4\\locales\\no.js","Hash":"F358E5586940350EE25A05DB184565D23EB1C66903E182EBEC812172F31CB55A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.cjs","Hash":"4608FAA8ED3D006312A7A6D7104765B111E32150138C388795327C69C5E79314"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ota.js","Hash":"66ED8C3CE00B2E9971ED5A17F002937405D8CDFEB399EBE012DB9D2317F42146"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.cjs","Hash":"9C369C4AB4F89DF3339DAE388E2BB2EDB7E72A4842B780890DD5CE733AF53A42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pl.js","Hash":"B7F82CF9F747785BEEEC05CD31D3D7493C52BD3647598924141568F148C07222"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.cjs","Hash":"B328AA16B991681BC0538E1034AF3D61704434F5F10FA2D3509456314CB3C460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ps.js","Hash":"1C15B81FCCE0CDC59DBCCA18DF5C4ECF4E176FC3FB7668207B9BA54DF43CCE46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.cjs","Hash":"8F91C3DDD94D52EC29708A2EFA4F6D0DFBC4ECD856708ECA843C0BAE031687F1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt-BR.js","Hash":"ABC52DB767B9DD938954776728EA7480CDCAB569A5A17664F60E5A2C1D63E60B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.cjs","Hash":"6AF7063F00EDE92BF48760FDE31B1FA61506BE18254E38E2AE6FCF7AAB997D89"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\pt.js","Hash":"93A820F60D571607BF34B69198F5B24617475584C0B22C0F8D160FCDEF096A46"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.cjs","Hash":"49F3E5315B019A14CD429729C81CAC5DE6996888AC1D9954219B15757177970E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ro.js","Hash":"54751D2866171C9C7CE1A72868DEC09EFA54D1B2B67401767594C5B360ACA38A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.cjs","Hash":"6CC82A211A5A72040148CFD929E1EC846FB1EA6C57388C7BF10AAE7F16F4D3A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ru.js","Hash":"40A019B53BD1684FD4B750DB87021520DD5D710F714010C0A594E5BCF5787478"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.cjs","Hash":"1CA6C89C6D63A2B8D22402F415CF99B153660F3986DD8A573F7F91BA1A28ACCA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sk.js","Hash":"AE7C49242E70149434C9051DD00209AFBD517D98BA54C13692371A5340B616DA"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.cjs","Hash":"F987D45D2948B9C1ECC666CBEC7F2470DABBD58A507391820FFD38F70C9DCE0C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sl.js","Hash":"490CA48F8AAE3AED660758B32856D49A9FC5C7E255DAD220E75ABAEF8C35140B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.cjs","Hash":"C637D45FD8DF36D8AFB549ADEB217085255CDC2FECC8DAC348A50786C73099BF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\sv.js","Hash":"448F36996BB0D159489B34AD7D86DF03E520A13E43B1C98EA2FB18D7ED4A3C95"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.cjs","Hash":"CEFEACA1216517FB545069408F4DF6861BE08DF745882360B6EA07F882B87A98"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ta.js","Hash":"8B6E1BC033FDAEFB1ACFC7EDF88C9F53C3A50CC892066EFFDAB306103E994D42"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.cjs","Hash":"8F8D44284F22935F9941DC5F242892C22A33CCCE8D6CEC0AF6FD379EAEB3282B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tg.js","Hash":"9A5C9A3B18B8CCDED28D66033575B22D823DF17A7AFA8BB9A733F31FE071462F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.cjs","Hash":"CE34BFCF9BE95CA74BF5034D45F957F291A5705997067A11D76740E6786438F6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\th.js","Hash":"913CC4962DDF5CB54ED694D04B7008493EF401D3333B26426B32F4890712574E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.cjs","Hash":"CF158CDBCA312AF9F2B879F78B09EBE189FABC272E67DBDE59ACD790DA883DAC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tk.js","Hash":"445ABFED18C5A9D79143B02C9CF9C171B41FB5DFF8FFC2CB59B7AEF7203E5A7F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.cjs","Hash":"E3343BC4BEC8B59AA1CB5EA270D38D816F2AC41A05CD9F9222A4567BC919A4D4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\tr.js","Hash":"BCA07607A27F518F19877DD9C2235FADA9C73EB56896F0F6E274781FAB71D64E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.cjs","Hash":"0565126E33D30FD26046FD5399FE6293E8827FA846C3A7FF414E4E63ACBFBF0A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.d.ts","Hash":"6484B25A0DE66353FF65D498318289E1EE89515BD6105C73D64DDDFFF8835699"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ua.js","Hash":"9391169FFBC72F777A83230B6FFCC3F4CF46AB5945EC540DE9EF4609DCA1F4CC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.cjs","Hash":"B8483F06866654D53B689B0540492E2424CB4A128922781084365FE52ED443AE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uk.js","Hash":"1E59BA41296AEB5B6142A6E5ED84712931E33E54AB0B9AE5D83FAF436FC3D968"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.cjs","Hash":"7D5C4E0FC0703E269FD2C98087187535D96D705BE0F5B53B7B8CB403CF8D5843"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\ur.js","Hash":"D37ED2C93408E0A6B6E1CD290117A6F0E9D7B2C83509CD34B502E1DD94899C87"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.cjs","Hash":"5694B9FD46B14F8645E241714B31B0AD1F06ED63122344906AA07C568E012BD3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\uz.js","Hash":"2CBE07635B03064FFAD0BFCC98D2D570F3264B9CD3E22BBD5C160CD0343F7872"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.cjs","Hash":"3019737524157CEC5925E8D7886DE8BD67AC21F923A1762505064DC93EBED177"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\vi.js","Hash":"15939ADAF263E0869C602D4B34C206178A235B8BEC11C8207CCD3FA50DE3A141"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.cjs","Hash":"8AB657A1E641ACC9F57B886B7B2ED47A96ED9A7677426A3047F14EDEC5041BB8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\yo.js","Hash":"88B33F6527C1A2FAAF159568330CF727C448DC468EAC72142A6FB24F8714AC1E"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.cjs","Hash":"1CB0D539C55DD7DEF2507F008879542FAF121A4E2D0EDEF87A8A9698A9A36517"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-CN.js","Hash":"8FC02F2BD4D92F46B24B8D82DA0EE95C962FC80C14DD7DD469500E14DE08D320"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.cjs","Hash":"D538244C13F88F72AA9B540F324590F546CE5649CC4540C9A439CB6B126384C7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.cts","Hash":"E0BFE601A9FDF6DEFE94ED62DC60AC71597566001A1F86E705C95E431A9C816D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.d.ts","Hash":"7CEB8BC679A90951354F89379BC37228E7CF87B753069CD7B62310D5CBBE1F11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\locales\\zh-TW.js","Hash":"01D9B119E318D8B9F1A8FA720D06424457429425A61D0730984B750E6A5EDF7D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.cjs","Hash":"EE96B7E28FC2182E1339E99AD95F6080B94645CDC187FE3F5FBB01BF9CD2A589"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.cts","Hash":"54EBE0B8BA6CC79583D3EB3C4953768C8936A7084811F9E52D68518FB8AA0712"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.d.ts","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\checks.js","Hash":"2A51B60CC14BC7BF1FE7AE61DF47A858E297798691DE6D89019F31E35BF25C4F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.cjs","Hash":"41171FB2495686F645DCCB177AE5F6462965D073C039EBB3DF7D9B3C990BC6C2"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.cts","Hash":"D50434C282F9E0CFE9D728F6E7A12988BFC6DE7BE655F40AD44D6BEE6F9FE9A3"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.d.ts","Hash":"DDBF61F8FB60C82085677C1EA3393C534F3885F61FF7EBB4559575A03F82A4CF"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\coerce.js","Hash":"52D5C50A16FF2A4A6C1615CF6933BE996C2FC20C7A7CC42221AB00A56A1072A4"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.cjs","Hash":"FB888413040C7FB36BDA2DA5B9BF7099934C8A08018A4A1DFF7D9AF3DDA3DFFB"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.cts","Hash":"92FB16AB5734BBA32A01CC9E89FA31CB8E3950FD319B9833461F971AAD6FB46C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.d.ts","Hash":"8662AB9738E720AA98B8A5879937384AC8B18BD869F638B9BB2331134E79014C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\deep-partial.js","Hash":"DD49D549AE82EF175A20A0E6398770CD4968D3DC713DA67CA3DD3EC94B869458"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.cjs","Hash":"892311C6152CE5335814D29CFF1453A517A44BEF13696E11FB8B030775EF8C11"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.cts","Hash":"7193693206753A2F92EBDC425C727E8A24FB41AE95D9110C2831EA6AD95458BC"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.d.ts","Hash":"1F9D305373B472DE09EBE9D1734CF01ED5C1E83FE8DEE737759342CB0FA57FA8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\external.js","Hash":"AB008C757DB2D32840BDFC270AD433010D8A71EAC5C2DCE9A7509DCEE087CD68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.cjs","Hash":"55796BD10E089338C913B0F62E96C2C8CE05691A780997109B11BEABDBB5EE81"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.cts","Hash":"8D48E5AE9380F13706B6791D3D0F8791F1234EF95E272EB9A3984DC34CB26A54"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.d.ts","Hash":"4AAAB6CF43AE5F4A414F9ED1C7133EAE08663CA7C58D5783662E0F0EEED24AEE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\in-out.js","Hash":"161B1B012A5354AD990F4BA6181835D4A186D79055DF35A5004036F83C17F66B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.cjs","Hash":"429B861F1D159FE1FDBB977ED4FBCA5C11641D4DF45D80D453768F8B0E710786"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.cts","Hash":"0F29E474BA3555DD52AD61783DC6277683DD19C36473589D6FE2D29E06D99F5A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.d.ts","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\index.js","Hash":"455D93E660B61FEEC18CD4C31E2F394627546AE8AB31F9BACDAB6318112AC31C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.cjs","Hash":"9B8F6E3AE34DD9035DC7C4023DED84C655236121C32A66DF3739DC28240EC460"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.cts","Hash":"17A9A3FE407D0E6BFC00F7E480E6090EFD455CD1CE4204572543D0492D17A721"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.d.ts","Hash":"3F2F3B037CD2BA39395AA6628FB616F4642AE8CBAB3B0F9EF786213745538658"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\iso.js","Hash":"24ACF58A401645BAAAB9846987E5387CDF7C9E659E2E0AA3B3B6B8AC5555A5ED"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.cjs","Hash":"7D8217F1F00486D3EF62F12BF425C09ADA8906A99D47EE19D2361C7CB78D45B8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.cts","Hash":"E2F75D2A4398AB938E6ACF260AA309EE3C8E1BECB1E543611D158403A83B0264"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.d.ts","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\parse.js","Hash":"B87374F4E821D583F699D83E4B74AC59E4A5A782C510959187A0BA209145D76B"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.cjs","Hash":"06FC34C10FB14CB50B09C525822886593FD501D9D9E964DEC8F2DFC67C58F399"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.cts","Hash":"E954D72F6CB37823E76F2D38FB3A754AD5F7EE8848911C6503D797C3479CCC8A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.d.ts","Hash":"47DEEBF947C136A77A88AFB2E1D45B538C1050D12299C2860BD93178EB074A68"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4\\mini\\schemas.js","Hash":"5614339BBEC6B9BE13ED1809E1215FE44D78E99F5F0EEE848C0BB3B25DC1C9B6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.cjs","Hash":"7C8D8F6E8B841A620BB49DE3D58BD1E97D0E8AACFA1F051747D7AE47B893E857"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.cts","Hash":"067A4A6299BFB7102F10533628B365F3C30C3B6C31ACE63AA986FFAB057990C1"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.d.ts","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\index.js","Hash":"92F42FEA7C90EC3F2F623A923D8798D2A316CB4FF93D6399084065B9214365DE"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod\\v4-mini\\package.json","Hash":"3E3125B5A537A24C3632C1C5C09640CE7BCB3935901B127AD8AE3C37A27F133F"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\LICENSE","Hash":"03CC9A630489A2544B799548A0E8B134F382FE09FA06DC22B339091B28B8F4A8"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\package.json","Hash":"14BD31FDB08C61E75573C0B8360D5CA15D80FC7B2B59BE02F5768A14195C7DA9"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.md","Hash":"35F95EFD74F17E67D7994536EDFE7CC199262E300636E27C0CE9CFF933F8BC13"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\README.v3.md","Hash":"9F9B4F1BBF4F88E865202476B5764D643A033359381D2C1D383E8B95EE9C0C07"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.mts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.d.ts","Hash":"569956333554CB1233D2A2232417342C19ED6791D49CAEC0BCE134951CC5874A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js","Hash":"CF39189063FD7FB19F7A102DF82F8AFEAEC64F62569F2A641CB930D2D9209136"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.js.map","Hash":"AF64523B5367E535446CAF736C2D0449C2083BA5446823C0D7C1BC6E5F87663A"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs","Hash":"844B87D16CAC9C3064C55C9131624B45C4073AF417528A8944DEBDE591AB2C43"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v3\\index.mjs.map","Hash":"B4D20A64777F32B7E54E4355B9A4A995837B69D234DDDBDFDED68FC13D326F28"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.mts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.d.ts","Hash":"4CD504A5A485504F9C7C0F428AD6FE52584A107C7AE6D1AE78FE906D6D532AB7"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js","Hash":"64BB2E472ED404426167036115CA64FAFB7751EA8487676FA33FC6A8F9042578"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.js.map","Hash":"09D6894315D3EB88A35BFC8465233B102B1E8B511F938C5AB16BBF77691EF188"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs","Hash":"FA4C302ED72ACE7A2D5189204AD156A3BBC24274C1C23ED9573D30874A24A4E6"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\node_modules\\zod-validation-error\\v4\\index.mjs.map","Hash":"3839BC5EBCF7EA8D3BF09B18778F9CC24C176BEEBEFEA53817D1A221900B8231"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\favicon.svg","Hash":"61BC9A161DE58248288E6905425D7180F0624C2865007B97D763FDAC12043A66"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\public\\icons.svg","Hash":"7CA2D67C9C3AEBF50CDC8709EE8AACF8CDB8CC7EA6325EA94939CAEF5DA1C53D"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.css","Hash":"C2571CE7245629994B8ADC84F6C48E1920F047A4E7E29C89A4AEB51EEB1B5433"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\App.jsx","Hash":"0D444E6C03ED0D789EEF3BD62EA3E608B45ECE7F33D7FB5072520B97504FA4A0"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\index.css","Hash":"BB7BD2803D47660E0C691A311C99E04126653B6AD77BDD24D6A5151352FCD852"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\main.jsx","Hash":"AE81F1C01F2C8018A1BA5CF73171921C8982D90B049BB6B039EA82F8E1DEC958"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\hero.png","Hash":"881FFBCAAFC212E49ADDAD08846A5B82761355FA20624253AF3477BA33262C5C"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\react.svg","Hash":"35EF61ED53B323AE94A16A8EC659B3D0AF3880698791133F23B084085AB1C2E5"},{"Path":"D:\\Phuc\\Dai hoc\\Nam bon\\BLOCKCHAIN\\-BLOCKCHAIN-PAYMENT-GATEWAY\\frontend\\src\\assets\\vite.svg","Hash":"2F1F6C6F90A0EF7422CBB4CFAFCD8AD329C507A18AFDC34CC21FA72179B9C54A"}]
    ✓ • 6m 51s

## User

Hãy đọc AGENTS.md, docs/local/implementation-plan.md và các tài liệu liên quan trong docs/local/.

Thực hiện các công việc sau:
1. Nắm rõ phạm vi, Business Rules và Acceptance Criteria của EPIC-03.
2. Kiểm tra cấu trúc và source code hiện tại của repository.
3. Đối chiếu hiện trạng với implementation-plan.md.
4. Xác định các dependencies, blockers và thông tin chưa được thống nhất.
5. Đề xuất task đầu tiên cần triển khai, các file cần tạo hoặc sửa đổi và tiêu chí kiểm thử.

Không tự bổ sung yêu cầu ngoài Jira.
Không thay đổi phạm vi của các Epic khác.
Chưa thực hiện coding cho đến khi tôi xác nhận kế hoạch.

## Assistant

Tôi sẽ đối chiếu kế hoạch với source code và cấu hình hiện tại, xác định phần còn thiếu, rồi đề xuất task đầu tiên cùng danh sách file và tiêu chí kiểm thử. Tôi chỉ đọc và phân tích, chưa chỉnh sửa file hay coding.

## Activity

    $ Get-Content -LiteralPath docs/local/requirements/EPIC-03.md,docs/local/requirements/US09-BPG-15.md,docs/local/requirements/US10-BPG-16.md,docs/local/requirements/US11-BPG-17.md,docs/local/requirements/US12-BPG-18.md,docs/local/architecture/integration-contracts.md -Encoding UTF8
    # EPIC-03 | Frontend DApp & Web3 Integration
    
    ## Mục tiêu
    
    Xây dựng Merchant Dashboard và Customer Checkout, kết nối ví và đồng bộ trạng thái thanh toán từ Blockchain.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-09: Merchant Dashboard & Payment Link/QR
    * US-10: Checkout Page & MetaMask
    * US-11: Web3.py Payment API & Event Listener
    * US-12: Transaction Status & Error Handling
    
    ## Hoàn thành khi
    
    Giao diện demo ba nghiệp vụ on-chain createInvoice, payInvoice, withdrawFunds, đọc dữ liệu và hiển thị trạng thái. Ứng dụng chỉ xác nhận Paid sau khi xác minh giao dịch thành công; luồng demo ổn định, bảo vệ dữ liệu nhạy cảm nếu phát sinh.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 2 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Người dùng kết nối và ký giao dịch bằng MetaMask. Không thu thập Private Key hoặc Seed Phrase.
    * **BR02:** Blockchain là nguồn dữ liệu chính. Web3.py đồng bộ trạng thái dựa trên giao dịch đã được xác minh thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-09 / BPG-15 – Merchant Dashboard:** Giao diện kết nối ví, nhập Order ID và danh sách mặt hàng (số lượng, đơn giá), tính tổng tiền, tạo hóa đơn on-chain; hiển thị invoiceId, số tiền/trạng thái, Payment Link hoặc QR dẫn đúng Checkout; chức năng rút tiền cho Merchant có quyền.
    * **US-10 / BPG-16 – Checkout & MetaMask:** Trang Checkout đọc đúng hóa đơn, giá gốc, chiết khấu, số tiền phải trả và trạng thái; kết nối MetaMask, approve khi cần và ký payInvoice; thông báo lỗi rõ ràng. Không thu thập Private Key/Seed Phrase.
    * **US-11 / BPG-17 – Web3.py Payment API & Event Listener:** Source code Payment API đọc hóa đơn/trạng thái từ Sepolia; listener xử lý receipt/log InvoicePaid của đúng contract, xác minh invoiceId và giao dịch thành công; dữ liệu thanh toán đã xác minh cho các module khác; xử lý Event lặp không tạo hành động/biên lai trùng.
    * **US-12 / BPG-18 – Transaction Status & Error Handling:** Giao diện trạng thái hóa đơn Unpaid/Paid/Withdrawn tách khỏi trạng thái giao dịch Pending/thành công/thất bại; Transaction Hash khi có, liên kết explorer, thông báo lỗi và đồng bộ lại khi refresh.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** Luồng UI gọi createInvoice/payInvoice/withdrawFunds theo ABI đã thống nhất; dữ liệu đầu vào tạo hóa đơn gồm Order ID, tổng tiền hợp lệ và ví ký giao dịch. Kết quả được đọc lại từ Blockchain, không tự gán Paid.
    * **Cho EPIC-02 (BPG-6):** Luồng kết nối ví, đọc balance/allowance và trạng thái sở hữu NFT, approve cho đúng PaymentGateway và thanh toán theo số tiền Smart Contract xác định.
    * **Cho EPIC-04 (BPG-8):** Dữ liệu Digital Invoice gồm Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng tiền và tham chiếu invoiceId/Merchant để liên kết CID; luồng truyền tham chiếu hóa đơn và ví cho truy xuất tài liệu. Sau khi xác minh thanh toán, chuyển dữ liệu invoiceId, Merchant, Customer, giá gốc, chiết khấu, số thực trả và Transaction Hash từ Blockchain cho module Receipt; chỉ kích hoạt tạo biên lai khi giao dịch hợp lệ. Phối hợp EPIC-04 về giao diện lịch sử, xem/tải tài liệu và xác thực chữ ký ví.
    * **Cho EPIC-05/06:** DApp chạy được, luồng demo Merchant/Customer, API và minh chứng giao dịch/trạng thái/lỗi.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước API contract (request, response, lỗi và cấu trúc dữ liệu thanh toán đã xác minh), schema Digital Invoice và quy ước tích hợp listener/Receipt theo BPG-31. Có thể phát triển UI bằng mock ABI/API rồi thay bằng ABI, địa chỉ và API thực khi EPIC-01/02/04 bàn giao. Tên endpoint và schema chi tiết do nhóm thống nhất, không phải AC mới. EPIC-03 phụ trách xác minh/dữ liệu thanh toán; EPIC-04 phụ trách tạo, bảo vệ và truy xuất tài liệu.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-15: Search, filter, pagination, tải QR PNG, dashboard thống kê nâng cao.
    * BPG-16: Tối ưu Checkout và trải nghiệm nâng cao.
    * BPG-17: Bắt buộc đúng 2 confirmations, checkpoint/backfill và xử lý reorg nâng cao.
    * BPG-18: Lịch sử giao dịch chi tiết, hiển thị phí gas, xử lý giao dịch dropped/replaced nâng cao.
    
    # [US-09] Merchant Dashboard & Payment Link/QR – Trang người bán
    
    ## 1. User Story
    
    Là Merchant, tôi muốn quản lý hóa đơn, tạo QR hoặc đường dẫn thanh toán để gửi cho Customer.
    
    ## 2. Mô tả chức năng
    
    Xây dựng Merchant Dashboard hiển thị hóa đơn và trạng thái; Merchant nhập mã đơn hàng và danh sách mặt hàng để tính tổng tiền, tạo hóa đơn bằng createInvoice() và chia sẻ link/QR dẫn đến đúng invoiceId. Chức năng rút tiền chỉ dành cho Merchant sở hữu hóa đơn đã Paid và chưa rút.
    
    ## 3. Flow
    
    1. Merchant kết nối ví và mở Dashboard.
    2. Nhập mã đơn hàng, mặt hàng, số lượng và đơn giá; kiểm tra tổng giá trị mặt hàng khớp số tiền hóa đơn rồi ký giao dịch tạo hóa đơn.
    3. Sau giao dịch thành công, Dashboard hiển thị invoiceId, trạng thái Unpaid, link hoặc mã QR tương ứng.
    4. Merchant xem hóa đơn của mình và rút tiền nếu đủ điều kiện theo BR của EPIC-01.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Merchant tạo được hóa đơn qua Dashboard và gửi giao dịch on-chain; tổng giá trị các mặt hàng (số lượng × đơn giá) phải khớp số tiền hóa đơn.
    * **AC02:** Link/QR chứa đúng tham chiếu hóa đơn và mở được Checkout tương ứng.
    * **AC03:** Dashboard đọc, hiển thị chính xác trạng thái và số tiền từ contract.
    * **AC04:** Chỉ ví Merchant hợp lệ được thực hiện rút tiền qua UI; sai quyền được xử lý rõ ràng.
    
    # [US-10] Checkout Page & MetaMask – Trang thanh toán
    
    ## 1. User Story
    
    Là Customer, tôi muốn mở trang Checkout, xem hóa đơn và ký thanh toán qua MetaMask để trả tiền cho Merchant.
    
    ## 2. Mô tả chức năng
    
    Trang Checkout hiển thị mã đơn, Merchant, số tiền, giảm giá nếu có và trạng thái hóa đơn. Kết nối MetaMask để thực hiện approve (ERC-20) và payInvoice.
    
    ## 3. Flow
    
    1. Customer mở link/QR hóa đơn.
    2. Trang tải thông tin hóa đơn từ contract và kiểm tra trạng thái; chỉ hóa đơn tồn tại, Unpaid được thanh toán.
    3. Customer kết nối MetaMask, xem số tiền phải trả sau chiết khấu theo Smart Contract và cấp quyền MyUSD nếu allowance chưa đủ.
    4. Customer nhấn Pay Now và ký giao dịch.
    5. Trang theo dõi kết quả; chỉ xác nhận Paid khi giao dịch thành công.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Checkout đọc được dữ liệu hóa đơn trực tiếp từ blockchain.
    * **AC02:** Chỉ cho phép thanh toán hóa đơn tồn tại và có trạng thái Unpaid; hiển thị đúng số tiền phải trả sau chiết khấu theo Smart Contract.
    * **AC03:** MetaMask xác nhận giao dịch, frontend không thu thập private key hoặc seed phrase.
    * **AC04:** Nếu từ chối ký, sai mạng hoặc không đủ số dư, trang báo lỗi rõ ràng mà không đánh dấu Paid.
    
    # [US-11] Web3.py Payment API & Event Listener – API và sự kiện
    
    ## 1. User Story
    
    Là Developer, tôi muốn Web3.py kết nối PaymentGateway và theo dõi InvoicePaid để đồng bộ kết quả on-chain với ứng dụng.
    
    ## 2. Mô tả chức năng
    
    Xây dựng API đọc thông tin hóa đơn/trạng thái và Event Listener đọc transaction receipt hoặc logs của Smart Contract. Backend chỉ đánh dấu thanh toán sau khi xác nhận giao dịch thành công.
    
    ## 3. Flow
    
    1. Frontend yêu cầu dữ liệu hóa đơn từ Payment API.
    2. Web3.py đọc contract qua Ethereum RPC.
    3. Sau khi Customer gửi giao dịch, listener lấy receipt/log InvoicePaid.
    4. Backend kiểm tra đúng contract, invoiceId và giao dịch thành công.
    5. API trả trạng thái để Dashboard/Checkout cập nhật.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** API đọc được thông tin hóa đơn và trạng thái từ blockchain.
    * **AC02:** Listener nhận, phân tích đúng Event InvoicePaid của contract đã triển khai.
    * **AC03:** Không ghi nhận Paid đối với giao dịch pending, failed hoặc không thuộc contract.
    * **AC04:** Xử lý lại một Event không tạo biên lai/hành động trùng (idempotency).
    
    # [US-12] Transaction Status & Error Handling – Trạng thái giao dịch
    
    ## 1. User Story
    
    Là người dùng, tôi muốn thấy trạng thái và lỗi giao dịch rõ ràng để biết hóa đơn đã thanh toán thành công hay chưa.
    
    ## 2. Mô tả chức năng
    
    Frontend hiển thị riêng trạng thái hóa đơn (Unpaid, Paid, Withdrawn) và trạng thái giao dịch (Pending, thành công, thất bại/từ chối). Dữ liệu đồng bộ từ contract/Web3.py, hiển thị Transaction Hash khi có và cho phép tra cứu lại.
    
    ## 3. Flow
    
    1. Người dùng gửi yêu cầu tạo/thanh toán/rút tiền.
    2. Giao diện hiển thị Pending khi chờ xác nhận.
    3. Listener hoặc truy vấn receipt xác minh kết quả giao dịch và đọc trạng thái hóa đơn từ Blockchain; Pending không đồng nghĩa Paid.
    4. Người dùng xem thông báo thành công/thất bại và liên kết explorer.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Trạng thái hiển thị không đánh đồng Pending với Paid.
    * **AC02:** Giao dịch thành công có Transaction Hash và trạng thái khớp blockchain.
    * **AC03:** Các lỗi revert, từ chối ví, sai mạng và RPC được thông báo dễ hiểu.
    * **AC04:** Refresh trang vẫn lấy lại trạng thái on-chain đúng, không thanh toán lặp.
    
    # Phase 3 — Integration Contracts
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-INT / Hợp đồng tích hợp ở mức ngữ nghĩa |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Đầu mối tích hợp EPIC-01–04 theo BPG-31; cá nhân TBD |
    | Nguồn / upstream | [Danh mục 11 nguồn](../business-rules.md#1-căn-cứ-và-cách-đọc), snapshot không ghi version |
    | Change log | 0.1: inventory interface, dữ liệu và khoảng trống; chưa chốt wire contract |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). BPG-31 DoD03 yêu cầu giao diện đủ để phát triển độc lập; tài liệu hiện chỉ xác nhận ngữ nghĩa có căn cứ. Không có ABI, OpenAPI hoặc JSON Schema được nhóm duyệt trong nguồn.
    
    ## 1. Network, RPC và artifacts
    
    | Hạng mục | Trạng thái / trách nhiệm |
    |---|---|
    | Network | Confirmed: Ethereum Sepolia (EPIC-01 BR01); giá trị chain ID cấu hình và explorer base URL chưa được nguồn bàn giao, TBD |
    | RPC | Confirmed: Web3.py đọc qua Ethereum RPC (BPG-17); URL/provider/transport/credentials/quota TBD, BPG-31/32 |
    | PaymentGateway | ABI + Contract Address + phiên bản deployment TBD; EPIC-01, BPG-5 |
    | MyUSD / Loyalty NFT | ABI + Contract Address + decimals/thông số thực tế TBD; EPIC-02, BPG-11/13 |
    | Interface versioning | Version ABI/API/schema, vị trí artifact, người duyệt và cách cập nhật TBD; BPG-31 DoD04 |
    
    Không có địa chỉ/endpoint giả dùng như artifact thật. Các thông số 18 decimals, 10 triệu token, 10.000 MYUSD/ví, Pinata/AES-256-GCM chỉ là Proposed trong BPG-31.
    
    ## 2. Input/Output giữa Epic — Confirmed về nội dung
    
    | Producer → consumer | Input / output nghiệp vụ | Jira / nguồn |
    |---|---|---|
    | 03 → 01 | Ý định tạo: Order ID, tổng tiền hợp lệ, ví Merchant ký; pay: tham chiếu invoice và ví Customer; withdraw: invoice và ví Merchant | EPIC-03 output B; BPG-2–4/15–16. Đây không phải danh sách ABI parameters |
    | 01 → 03 | invoiceId, Order ID, Merchant, giá gốc, trạng thái; số phải trả, kết quả payment/withdraw; ABI/address/Event | EPIC-01 output A/B; BPG-2–5 |
    | 02 → 03 | ABI/address token/NFT, balance/allowance/NFT ownership, tiền do contract quyết định, NFT nhận được | EPIC-02 output B; BPG-11–14 |
    | 03 → 02/01 | Customer approve đúng PaymentGateway khi allowance thiếu; pay theo giá contract | BPG-12/16; không gọi transferFrom từ UI thay Gateway |
    | 03 → 04 | Order ID, items/số lượng/đơn giá/tổng; invoiceId/Merchant để mapping; payment đã xác minh gồm invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, tx hash | EPIC-03 output B; BPG-19/20 |
    | 04 → 03 | CID/tham chiếu, dữ liệu công khai được phép, trạng thái có/không Receipt, tài liệu theo quyền, lịch sử Customer và lỗi | EPIC-04 output B; BPG-19–22 |
    | 03 → 05/06 | DApp/API, luồng demo, dữ liệu và minh chứng tx/trạng thái/lỗi, không secret | EPIC-03 output B; EPIC-05/06 |
    
    ## 3. Smart Contract Functions và Events
    
    | Interface được nguồn xác nhận | Input/output ngữ nghĩa | ABI và điểm TBD |
    |---|---|---|
    | createInvoice() | Tạo invoice theo Order ID/tổng tiền/ví Merchant; đọc lại invoiceId, Unpaid | Tham số, kiểu, return, cách lấy ID qua dữ liệu hoặc Event; BPG-2/15 |
    | payInvoice() | Thanh toán invoice tồn tại Unpaid bằng MyUSD; kết quả Paid, Customer, thực thu, hash và InvoicePaid | Tham số/return/revert; tích hợp discount/mint; BPG-3/12–14/16 |
    | withdrawFunds() | Merchant sở hữu rút toàn bộ thực thu một lần sau Paid; đọc Withdrawn, còn rút 0 | Tham số/return/revert; Event tên cụ thể không bắt buộc; BPG-4/15 |
    | Đọc invoice và số phải trả | invoiceId; giá gốc, Merchant/Order ID/trạng thái; giá theo Customer/NFT | Tên hàm, kiểu ID, enum encoding, quote theo ví, Customer/discount thực tế lấy ở đâu; BPG-5/14/16 |
    | ERC-20 balanceOf, allowance, approve, transferFrom | Đọc token/owner/spender; UI approve PaymentGateway; Gateway thu đúng tiền | ABI/types/units, giá trị approve nhóm thống nhất; BPG-11/12 |
    | Kiểm tra NFT và mint | Đọc sở hữu hợp lệ, mint theo thực trả >100 | Interface cụ thể, mint/ownership, cách lấy tokenId; BPG-13/14; không thêm tên hàm bắt buộc |
    | InvoicePaid | Bằng chứng payment đúng contract/invoiceId kèm receipt thành công | Signature, indexed fields, kiểu trường/topics và version TBD; BPG-3/17 |
    
    Các tên có dấu () mô tả nghiệp vụ theo nguồn, không khẳng định hàm không tham số. Không bắt buộc thêm InvoiceCreated/Withdrawn Event. Trường Receipt không có trong InvoicePaid phải đọc từ on-chain tương ứng (EPIC-01 output B); vị trí và cách giữ dữ liệu lịch sử cần chốt Q-03.
    
    ## 4. API Request/Response
    
    Các dòng sau là **Confirmed về nhu cầu dữ liệu**, không phải endpoint/schema wire đã chốt. Method/path, status HTTP, tên field, kiểu/required/null, pagination và lỗi code chưa có trong nguồn. Không thêm pagination vào MVP.
    
    | Giao tiếp | Request ngữ nghĩa | Response ngữ nghĩa / lỗi nguồn |
    |---|---|---|
    | UI → Payment API: đọc invoice | Tham chiếu invoice; ngữ cảnh Customer nếu đọc giá theo NFT | Dữ liệu invoice/trạng thái từ chain, giá phải trả theo contract; không tồn tại/RPC lỗi (BPG-16–18) |
    | UI → Payment API: theo dõi kết quả | Tx hash khi đã có và tham chiếu invoice; cách gửi/query TBD | Pending hoặc kết quả xác minh, invoice state và hash; failed/wrong contract/invoice không được Paid (BPG-17/18) |
    | UI → Document module: Invoice/Profile upload | Dữ liệu Invoice/Profile, ví và bằng chứng quyền theo giao thức TBD | CID/tham chiếu mapping đúng hoặc lỗi upload/permission (BPG-19/22) |
    | Payment verifier → Receipt module | Payment đã xác minh tại §5 | Kết quả có/không Receipt và tham chiếu/CID hoặc lỗi; cơ chế gọi/ack TBD (BPG-17 AC04; BPG-20) |
    | UI → Document module: đọc công khai | Tham chiếu invoice/Merchant | Chỉ thông tin được phép trước trả tiền, không cấp plaintext riêng tư (BPG-31) |
    | UI ↔ Document module: xác thực và xem/tải/lịch sử | Bằng chứng ký ví, tài nguyên; giao thức challenge/nonce TBD | Nội dung được phép/Receipt PDF/lịch sử Customer; permission denied, thiếu CID/file, tải lỗi (BPG-21/22) |
    
    Không suy diễn request từ browser là payment đã xác minh. Payment API xác minh; Document module xác thực nguồn bàn giao nội bộ và quyền truy xuất theo interface cần thống nhất Q-04/08. UI không nhận khóa giải mã công khai.
    
    ## 5. Data Schema — từ điển dữ liệu, chưa phải JSON Schema
    
    | Nhóm | Nội dung bắt buộc về mặt nghiệp vụ theo nguồn | Chưa thống nhất |
    |---|---|---|
    | Invoice on-chain | invoiceId, Order ID, Merchant, tiền gốc, trạng thái; BPG-2 | ABI/types/encoding/read interface |
    | Digital Invoice | Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng; tham chiếu invoiceId/Merchant để link CID; EPIC-03 output B, BPG-19 | Tên thuộc tính item, kiểu tiền/số lượng, required/null, thời điểm upload/mapping |
    | Giá / quote | Giá gốc, discount, số phải trả theo contract và ví Customer; BPG-14/16 | Discount biểu diễn tỷ lệ hay số tiền hoặc cả hai, units/rounding mapping |
    | Payment đã xác minh | invoiceId, Merchant, Customer thực trả, giá gốc, discount, số thực trả, transaction hash; EPIC-03 output B | Wire types, nguồn từng field, version và định danh chống trùng; không lấy quote hiện tại thay giá trị lúc trả |
    | Receipt | PDF tối thiểu invoiceId, giá gốc, discount, thực trả, hash; Receipt CID liên kết đúng invoice; BPG-20 | Interface metadata/schema, mapping và cơ chế giữ một bản chính thức |
    | Merchant Profile | Nhận diện Merchant, chính sách hoàn tiền; Profile CID; BPG-19 | Fields chi tiết và phân loại công khai/nhạy cảm; chính sách không thêm nghiệp vụ refund |
    | CID mapping | Invoice CID, Receipt CID, Profile CID đúng invoiceId/Merchant; EPIC-04 BR01 | Nơi lưu, quyền cập nhật, tính nhất quán; không mặc định on-chain |
    | Trạng thái | Invoice: Unpaid/Paid/Withdrawn; tx: Pending/thành công/thất bại hoặc từ chối; Receipt: có/không | Enum wire và trạng thái chưa đọc được; không phát minh Receipt lifecycle chi tiết |
    
    Không thể chốt schema máy đọc khi chưa có ID encoding, decimals, tiền theo đơn vị nhỏ nhất, định dạng địa chỉ/hash, nullability và error envelope. Round Half Up 2 chữ số là Confirmed; token 18 decimals chỉ Proposed. Tổng mặt hàng phải khớp invoice (BPG-15 AC01); quy tắc đầu vào chi tiết đang On Hold không được tự bổ sung.
    
    ## 6. Xác minh và chống trùng
    
    **Confirmed:** BPG-17 AC02–04 yêu cầu receipt/log InvoicePaid đúng contract, đúng invoiceId và giao dịch thành công; pending/failed/sai contract không Paid. Invoice state đọc lại on-chain; dữ liệu đã xác minh mới chuyển Receipt. BPG-20 yêu cầu một Receipt chính thức; EPIC-04 BR02 tách lỗi IPFS khỏi payment.
    
    **TBD:** cách đối chiếu receipt/log/transaction, nơi lưu tiến độ xử lý/chống trùng, định danh event, ranh giới retry/ack khi listener restart hoặc PDF/upload lỗi, cách bảo đảm dữ liệu gắn deployment/network. Các cơ chế này phục vụ AC hiện hành; không đồng nghĩa bắt buộc checkpoint/backfill/reorg nâng cao hoặc đúng 2 confirmations. Chưa chọn queue/database hoặc khóa idempotency cụ thể.
    
    ## 7. Review, validation và các vấn đề cần xác nhận
    
    Đây là danh sách câu hỏi thiết kế, **không phải BR/AC mới hoặc Implementation Plan**. Mỗi mục ở bản 0.1, trạng thái chưa giải quyết; owner là vai trò đề nghị xác nhận, cá nhân TBD.
    
    | ID / mức | Nguồn, kỳ vọng so với quan sát | Tác động / nội dung cần xác nhận | Owner / kết quả |
    |---|---|---|---|
    | Q-01 / blocker | BPG-31 DoD01/04: cần đồng thuận; nguồn chỉ nêu stack đề xuất | Nhóm chốt stack/version, owner, phiên bản interface và người duyệt; Solidity/Sepolia/MetaMask/Web3.py có căn cứ riêng, không biến toàn stack thành Confirmed | 4 thành viên / BLOCKED |
    | Q-02 / blocker | BPG-5/11/13, BPG-31 DoD03: cần ABI/deployment; chưa có artifacts | Bàn giao ABI/signatures/Event/indexed fields, invoice ID/status encoding, ba addresses, network config/RPC/explorer; môi trường theo BPG-32 chưa có nguồn | EPIC-01/02, BPG-32 / BLOCKED |
    | Q-03 / blocker | BPG-12/14/20: tiền phải khớp; chưa có quy ước wire/on-chain | Chốt decimals/units/rounding, nguồn từng field receipt, cách đọc giá và Customer tại thời điểm thanh toán, NFT interface; không dùng quote sau payment để tái tính lịch sử | EPIC-01/02/03/04 / BLOCKED |
    | Q-04 / blocker | EPIC-03/04 output C: cần API/schema sớm; nguồn chưa có wire contract | Chốt method/path, types/required/null, error codes, auth nội bộ, dữ liệu payment, Invoice/Profile/Receipt schemas, cách frontend theo dõi tx | EPIC-03/04 / BLOCKED |
    | Q-05 / major | BPG-16 AC01 đọc trực tiếp; BPG-17 flow 1 qua API; hai đường chưa phân vai | Proposed: Checkout đọc trực tiếp bằng wallet/read provider, API cấp trạng thái đã xác minh; phương án API-only cần làm rõ AC01 trước khi chọn. Chốt nguồn hiển thị khi dữ liệu tạm lệch; chi phí là hai đường cần đồng bộ | EPIC-03 / BLOCKED, cần review |
    | Q-06 / blocker | BPG-17 AC04 và BPG-20: chống trùng cả hai phía; thiếu cơ chế | Proposed: thống nhất định danh payment/event và mapping Receipt chính thức giữa hai module. Chọn nơi giữ trạng thái, ack/retry và khôi phục sau lỗi; không mặc định số retry hay queue. Tránh bỏ sót Receipt sau khi đã đánh dấu event xử lý | EPIC-03/04 / BLOCKED |
    | Q-07 / major | BPG-15/18: create/withdraw/refresh đúng chain; chưa có read/lookup interface | Chốt cách lấy invoiceId sau create, liệt kê invoice Merchant, khôi phục tx hash/status sau refresh và nhận lỗi revert; Event thêm tên cụ thể không bắt buộc | EPIC-01/03 / BLOCKED |
    | Q-08 / blocker | BPG-19–22: quyền/chống replay/mã hóa bắt buộc; chi tiết chưa bàn giao | Chốt ma trận tài nguyên/vai trò, trường công khai Checkout, challenge/signature/session/chống replay, giữ khóa, CID mapping, thứ tự upload/link Invoice. Không áp TTL 5/60 phút hoặc AES như đã duyệt | EPIC-04 phối hợp 03 / BLOCKED |
    | Q-09 / major | BPG-21 cần lịch sử tài liệu; BPG-18 hoãn lịch sử giao dịch chi tiết | Không có mâu thuẫn trực tiếp; chốt UI/owner cho lịch sử hóa đơn của Customer thực trả, xem/tải PDF; giữ search/filter/pagination ngoài MVP | EPIC-03/04 / BLOCKED, cần review |
    | Q-10 / major | BPG-31 nhắc 17 BR/100 AC; bộ nguồn có 17 BR và chỉ 16 AC EPIC-03 | Đối chiếu Story liên Epic, BPG-32 và rubric gốc khi được cung cấp; không tuyên bố kiểm đủ 100 AC hoặc DoD hoàn tất | BA/nhóm và EPIC-05/06 / BLOCKED |
    
    Đã đối chiếu ngữ nghĩa với 11 nguồn và ba tài liệu Phase 3 còn lại: PASS về phạm vi/truy vết, không có mâu thuẫn BR/AC trực tiếp được chứng minh. API/ABI/schema thực thi và readiness tích hợp vẫn BLOCKED. Không có xác nhận bên ngoài repository hay kết quả kiểm thử runtime trong lần phân tích này.
    ✓ • 300ms

## Activity

    $ Get-Content -LiteralPath AGENTS.md,docs/local/implementation-plan.md -Encoding UTF8
    # Repository Guidelines
    
    ## Vai trò và phạm vi EPIC-03
    
    Làm việc trong vai trò Software Architect, Blockchain Developer và System Analyst cho EPIC-03/BPG-7:
    
    - **BPG-15:** Merchant Dashboard, createInvoice, link hoặc QR, withdraw.
    - **BPG-16:** Checkout, MetaMask, approve khi cần và payInvoice.
    - **BPG-17:** Web3.py Payment API, InvoicePaid listener, xác minh và chống trùng.
    - **BPG-18:** trạng thái, hash/explorer, lỗi và đồng bộ sau refresh.
    
    Chỉ sửa phần phục vụ task được giao. Không sửa thành phần Epic khác khi chưa được cho phép: PaymentGateway thuộc EPIC-01; Token/NFT thuộc EPIC-02; Receipt/IPFS/mã hóa/RBAC thuộc EPIC-04. `backend/` dùng chung không đồng nghĩa toàn bộ backend thuộc EPIC-03. Khi gặp dependency ngoài phạm vi, nêu đầu mối và điểm cần xác nhận.
    
    ## Tài liệu phải đọc trước task
    
    Đọc [EPIC-03](docs/local/requirements/EPIC-03.md) và AC01–AC04 của cả bốn Story: [BPG-15](docs/local/requirements/US09-BPG-15.md), [BPG-16](docs/local/requirements/US10-BPG-16.md), [BPG-17](docs/local/requirements/US11-BPG-17.md), [BPG-18](docs/local/requirements/US12-BPG-18.md).
    
    Đọc [Business Rules](docs/local/business-rules.md), [Architecture](docs/local/architecture/system-architecture.md), [Integration Contracts](docs/local/architecture/integration-contracts.md), [Payment Workflow](docs/local/architecture/payment-workflow.md) và [BPG-31](docs/local/dependencies/BPG-31.md). Đối chiếu dependencies [EPIC-01](docs/local/dependencies/EPIC-01.md), [EPIC-02](docs/local/dependencies/EPIC-02.md), [EPIC-04](docs/local/dependencies/EPIC-04.md), [EPIC-05](docs/local/dependencies/EPIC-05.md), [EPIC-06](docs/local/dependencies/EPIC-06.md).
    
    BR/AC hiện hành là căn cứ; Phase 3 đang Draft, không thay thế nguồn. Không tự thêm yêu cầu, sửa nguồn Phase 1–2 hoặc triển khai **On Hold**. Ghi xung đột và xin làm rõ thay vì tự chọn yêu cầu.
    
    ## Cấu trúc, stack và tích hợp
    
    - `frontend/src/`: scaffold React/Vite; assets tại `src/assets/`, static tại `public/`.
    - `backend/app/main.py`: scaffold FastAPI hiện chỉ có `/health`; dependencies gồm Web3.py/pytest.
    - `contracts/`: scaffold Hardhat/Solidity/TypeScript, test Counter tại `test/` và `contracts/*.t.sol`; xem `contracts/AGENTS.md` nếu được phép sửa.
    
    Có scaffold không chứng minh stack đã được nhóm duyệt hay nghiệp vụ đã chạy. Sepolia/MetaMask/Web3.py có căn cứ yêu cầu; stack đề xuất và phần chưa chốt theo BPG-31 phải giữ **Proposed/TBD**. Không tự đặt ABI, địa chỉ, endpoint, schema, decimals hoặc cơ chế lưu trữ. Tra Q-01–Q-10 trong Integration Contracts; mock phải được ghi rõ, không dùng làm bằng chứng tích hợp thực.
    
    ## BR/AC bắt buộc
    
    Tuân thủ đầy đủ nguồn, đặc biệt:
    
    - Tổng mặt hàng khớp invoice; link/QR đúng invoice; chỉ Merchant sở hữu rút theo điều kiện contract (BPG-15).
    - Checkout đọc trực tiếp blockchain; chỉ invoice tồn tại/Unpaid được trả; approve đúng Gateway, tiền và discount theo contract (BPG-16; EPIC-02 BR01–04).
    - Chỉ công nhận Paid sau xác minh thành công, đúng contract/invoiceId; Event lặp không tạo hành động/Receipt trùng (BPG-17).
    - Tách Unpaid/Paid/Withdrawn khỏi trạng thái tx; báo lỗi rõ, có hash/explorer khi có và refresh không trả lặp (BPG-18).
    - Receipt chỉ nhận payment đã xác minh; IPFS lỗi không đảo payment hoặc chặn withdraw (EPIC-04 BR01–04).
    
    ## Coding, bảo mật và kiểm thử
    
    Theo style lân cận: JavaScript hai spaces, single quotes, không semicolon; Python bốn spaces. Dùng PascalCase cho component, camelCase cho JS, snake_case cho Python. Frontend dùng ESLint; chưa có formatter chung.
    
    Không thu/log/commit private key, seed, token dịch vụ hoặc khóa giải mã. Dùng `.env.example`; `VITE_*` là công khai. Tích hợp xác thực ví/quyền tài liệu theo EPIC-04, không coi CID là quyền truy cập.
    
    Chạy trong module tương ứng: frontend `npm run dev`, `npm run lint`, `npm run build`; backend `python -m uvicorn app.main:app --reload`, `python -m pytest`. Frontend chưa có test script; backend chưa có suite; không tự đặt coverage bắt buộc. Khi thay đổi hành vi, kiểm thử AC liên quan, gồm lỗi ví/mạng/RPC/revert, Event lặp và refresh. Phân biệt kết quả mock với minh chứng Sepolia; báo checks đã chạy và giới hạn. PR tham chiếu Jira, mô tả thay đổi, checks và TBD còn lại.
    # Implementation Plan — EPIC-03: Frontend DApp & Web3 Integration
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / phiên bản | P3-PLAN / 0.1 |
    | Trạng thái / ngày | Draft — Proposed, chờ review / 2026-11-29 |
    | Owner | Vai trò phụ trách EPIC-03; cá nhân, effort và lịch triển khai TBD |
    | Upstream | AGENTS.md; 15 tài liệu Markdown hiện có trong docs/local; Phase 3 v0.1, nguồn Phase 1–2 không ghi version |
    | Change log | 0.1: đề xuất thứ tự công việc, dependencies, deliverables và kiểm thử; chưa triển khai |
    
    ## 1. Căn cứ, mục tiêu và phạm vi
    
    Tuân thủ [AGENTS.md](../../AGENTS.md), [EPIC-03/BPG-7](requirements/EPIC-03.md) và toàn bộ AC01–AC04 tại [BPG-15](requirements/US09-BPG-15.md), [BPG-16](requirements/US10-BPG-16.md), [BPG-17](requirements/US11-BPG-17.md), [BPG-18](requirements/US12-BPG-18.md). Tham chiếu [Business Rules](business-rules.md), [System Architecture](architecture/system-architecture.md), [Integration Contracts](architecture/integration-contracts.md), [Payment Workflow](architecture/payment-workflow.md), [BPG-31](dependencies/BPG-31.md) và dependencies [EPIC-01](dependencies/EPIC-01.md), [EPIC-02](dependencies/EPIC-02.md), [EPIC-04](dependencies/EPIC-04.md), [EPIC-05](dependencies/EPIC-05.md), [EPIC-06](dependencies/EPIC-06.md).
    
    **Confirmed** là yêu cầu nguồn; **Proposed** là cách chia giai đoạn/task/test trong kế hoạch này, chưa phải đồng thuận nhóm; **TBD** là quyết định hoặc artifact chưa bàn giao. Test Case ID chỉ phục vụ truy vết, không tạo AC hay ticket Jira mới. Yêu cầu mới nhất cho phép lập kế hoạch, thay giới hạn “chưa lập Implementation Plan” của lần phân tích trước; các tài liệu nguồn giữ nguyên.
    
    Mục tiêu Confirmed: demo Merchant tạo/rút tiền và Customer thanh toán qua MetaMask trên Sepolia; UI/API lấy dữ liệu on-chain; chỉ xác nhận Paid sau xác minh hợp lệ; tích hợp tài liệu với EPIC-04. Phạm vi EPIC-03 gồm Dashboard, Checkout, Web3.py Payment API/listener, trạng thái/lỗi và phía giao tiếp Invoice/Receipt/lịch sử tài liệu theo quyền.
    
    Không triển khai contract, Token/NFT, module PDF/IPFS/mã hóa/RBAC hoặc thành phần Epic khác khi chưa được phép. Không triển khai On Hold theo nguồn: search/filter/pagination, QR PNG, thống kê/UX nâng cao, đúng 2 confirmations, checkpoint/backfill/reorg nâng cao, lịch sử giao dịch chi tiết, gas UI, dropped/replaced nâng cao; không nhập lại các yêu cầu đang hoãn của Epic khác. Lịch sử hóa đơn Customer phục vụ xem/tải tài liệu vẫn thuộc tích hợp MVP, khác lịch sử giao dịch chi tiết.
    
    ## 2. Thứ tự User Stories — Proposed
    
    1. **G0:** làm rõ hợp đồng tích hợp BPG-31 trước phần phụ thuộc kỹ thuật.
    2. **G1:** BPG-17 phần đọc API/xác minh và BPG-18 phần mô hình trạng thái/lỗi; chuẩn bị nền cho hai UI.
    3. **G2:** BPG-15 phần create/read/link hoặc QR; chưa nghiệm thu toàn Story vì withdraw cần invoice Paid.
    4. **G3:** BPG-16 connect/approve/pay; hoàn thiện listener BPG-17 và trạng thái BPG-18 với payment thật.
    5. **G4:** hoàn tất withdraw BPG-15, handoff Receipt và tích hợp tài liệu EPIC-04; kiểm tra lại idempotency.
    6. **G5:** hồi quy/E2E Sepolia, hoàn tất BPG-18 và bàn giao EPIC-05/06.
    
    BPG-18 được phát triển và kiểm thử cùng từng nghiệp vụ, không đợi cuối mới xử lý lỗi. Sau interface được nhóm review, UI mock và phần backend độc lập có thể làm song song. Mock không cho phép đóng AC yêu cầu blockchain. Chưa ấn định ngày, nhân sự hoặc chọn thư viện mới.
    
    ## 3. Task, deliverables và điều kiện qua giai đoạn
    
    Mã Gx.y là công việc kế hoạch, không thay Jira ID. Mỗi giai đoạn chỉ bắt đầu phần phụ thuộc khi đầu vào tương ứng đã được xác nhận; phần không phụ thuộc vẫn có thể chuẩn bị. Các điều kiện bên dưới là kiểm soát kế hoạch Proposed, không bổ sung AC sản phẩm.
    
    | Giai đoạn / đầu vào | Task EPIC-03 dự kiến | Deliverables và điều kiện kết thúc | Truy vết / test |
    |---|---|---|---|
    | **G0 — Interface readiness**. Đầu vào: nguồn BR/AC và review BPG-31 | G0.1 đối chiếu 16 AC, chốt owner với nhóm; G0.2 cùng EPIC-01/02/04 làm rõ ABI/read-price/Event, tiền, API/schema và auth; G0.3 nhận cấu hình/môi trường BPG-32 và dữ liệu test | Bản interface/schema được nhóm thống nhất, artifact/version/owner rõ; danh sách TBD còn lại và phạm vi bị chặn. Có thể bàn giao interface trước deploy, nhưng chưa coi là địa chỉ/ABI thực. Không tự xác nhận DoD01/03/04 | BPG-31; Q-01–Q-10. Review tài liệu, chưa nghiệm thu runtime |
    | **G1 — Payment API và trạng thái nền**. Cần stack/interface đọc được duyệt; tích hợp thật cần ABI/RPC/address | G1.1 đọc invoice/status bằng Web3.py; G1.2 xây phần xác minh receipt/log đúng contract/invoiceId/thành công; G1.3 chuyển trạng thái/lỗi ra interface đã thống nhất, tách invoice/tx; G1.4 chuẩn bị dữ liệu kiểm thử verifier/chống trùng theo thỏa thuận | Payment API đọc được chain; verifier có kiểm thử thành công/loại bỏ payment không hợp lệ; mô hình hiển thị và lỗi theo contract. Chống trùng nội bộ có thể kiểm thử, nhưng AC04 BPG-17 chưa hoàn tất nếu thiếu phối hợp Receipt | BPG-17 AC01–03, một phần AC04; BPG-18 AC01/03; TC17-01–04, TC18-01/03 |
    | **G2 — Merchant create/read/share**. Cần interface create, cách lấy invoiceId và liệt kê/đọc invoice Merchant, quy ước tiền | G2.1 wallet; G2.2 form Order ID/items, tính tổng khớp invoice; G2.3 ký createInvoice, đọc lại kết quả; G2.4 hiển thị invoice và link hoặc QR đúng Checkout; G2.5 chuẩn bị handoff Digital Invoice theo schema | Dashboard create/read/share; dữ liệu Invoice sẵn sàng chuyển EPIC-04, không tự lưu mapping. Link phải mở được Checkout, có thể kiểm tra mock trước và kiểm lại G3. Withdraw chưa hoàn tất | BPG-15 AC01–03; EPIC-03 output B; TC15-01–03, TC18-01–03 |
    | **G3 — Checkout và payment**. Cần G1/G2, interface token/NFT/giá, ví test; Q-03/05 được làm rõ | G3.1 đọc trực tiếp invoice và trạng thái; G3.2 kết nối MetaMask, đọc balance/allowance/NFT/giá contract; G3.3 approve đúng Gateway nếu thiếu; G3.4 ký payInvoice, xác minh và cập nhật trạng thái; G3.5 hoàn thiện listener tạo payment đã xác minh cho EPIC-04 | Checkout trả tiền thật trên Sepolia, tiền khớp contract; listener đúng deployment, dữ liệu gồm invoiceId/Merchant/Customer/giá gốc/discount/thực trả/hash. Chỉ kiểm thử handoff mock nếu EPIC-04 chưa có, không coi là tích hợp Receipt đạt | BPG-16 AC01–04; BPG-17 AC01–03; BPG-18 AC01–03; TC16-01–04, TC17-01–03, TC-X01 |
    | **G4 — Withdraw và documents**. Cần invoice Paid, interface withdraw và Document API/quyền/chống trùng được duyệt, module EPIC-04 hoạt động | G4.1 UI withdraw đúng Merchant/điều kiện; G4.2 tích hợp Invoice/Profile và CID/tham chiếu theo quyền; G4.3 handoff payment đã xác minh và kiểm tra Event lặp với Receipt; G4.4 xem/tải/lịch sử hóa đơn Customer, ký ví theo interface EPIC-04; G4.5 xử lý lỗi tài liệu độc lập payment | Merchant rút một lần và đọc Withdrawn; Digital Invoice/Profile liên kết đúng; Receipt được EPIC-04 tạo và truy xuất theo quyền; không bản sao; lỗi IPFS không chặn Paid/Withdrawn. Không sửa backend tài liệu hoặc smart contract ngoài quyền được giao | BPG-15 AC04; BPG-17 AC04; EPIC-04 BR01–04/BPG-19–22; TC15-04, TC17-04, TC-X02–04 |
    | **G5 — Hồi quy và bàn giao**. Cần G1–G4 thật, dữ liệu/môi trường và hỗ trợ EPIC-05 | G5.1 refresh/khôi phục trạng thái cho create/pay/withdraw; G5.2 chạy ma trận 16 AC, negative tests và E2E; G5.3 rà secret, lint/build và tests liên quan; G5.4 bàn giao minh chứng và giới hạn | Ma trận kết quả theo AC, hash/explorer, ảnh UI/lỗi và tài liệu có quyền; hướng dẫn chạy/cấu hình không chứa secret; lỗi còn mở/TBD rõ. Nghiệm thu chỉ dựa kết quả thật, nhóm review, không chỉ có mock hoặc kế hoạch | BPG-15–18 toàn bộ AC; EPIC-05/06; TC18-04, TC-X05 và hồi quy toàn bảng |
    
    ## 4. Dependencies và ranh giới bàn giao
    
    | Producer → consumer / Jira | Đầu vào cần nhận / đầu ra phải cung cấp | Giai đoạn bị ảnh hưởng |
    |---|---|---|
    | EPIC-01 → 03; BPG-2–5 | ABI/version/address Sepolia; create/pay/withdraw, invoice/status/read-price, InvoicePaid và cách đọc dữ liệu payment lịch sử | G1–G5; không tự thêm hàm/Event hoặc deploy thay EPIC-01 |
    | EPIC-02 → 01/03; BPG-11–14 | Token/NFT ABI/address, decimals/units, balance/allowance/ownership, quy tắc discount/mint và ví MyUSD thử nghiệm | G2 tính tổng, G3 giá/approve/pay, G5 đối chiếu |
    | EPIC-03 → 04; BPG-15/17 | Digital Invoice/Order/items/tổng và tham chiếu invoiceId/Merchant; payment đã xác minh, hash và Customer thực trả | G0 bàn giao schema sớm; G2/G3 cung cấp dữ liệu; G4 kiểm tích hợp |
    | EPIC-04 → 03; BPG-19–22 | Document API/schema, ma trận quyền, ký ví/chống replay, dữ liệu công khai, CID mapping, Receipt có/không, lịch sử/xem/tải và lỗi | G4; phải thống nhất chống trùng hai phía với BPG-17 AC04 |
    | BPG-31/32 → nhóm | Đồng thuận stack/interface/owner; RPC/network/explorer/API URL, môi trường và dữ liệu test. BPG-32 chỉ được nhắc, chưa có tài liệu chi tiết | G0 và mọi tích hợp thật; không giả định cấu hình là deployment |
    | EPIC-03 → EPIC-05/06; BPG-23–30 | DApp/API, luồng demo, test results, hash/trạng thái/lỗi và minh chứng tài liệu không secret | G5; EPIC-05 chủ trì kiểm thử liên Epic, EPIC-06 báo cáo/demo |
    
    ## 5. Test Cases và AC tương ứng — Proposed cách kiểm chứng
    
    Tất cả case dưới đây **chưa chạy**. Mỗi dòng có thể triển khai thành nhiều phép thử; số dòng không phải số test bắt buộc mới. Fixtures/giá trị tiền cụ thể, công cụ frontend và cách tự động hóa TBD sau G0. Expected result lấy từ nguồn, không áp giới hạn On Hold.
    
    | Test Case / giai đoạn | Tiền điều kiện và thao tác | Kết quả kỳ vọng / AC nguồn |
    |---|---|---|
    | TC15-01 / G2,G5 | Merchant kết nối; nhập items có tổng khớp rồi tạo; thử tổng không khớp | Trường hợp hợp lệ tạo on-chain, đọc lại invoice; không chấp nhận tổng lệch. **BPG-15 AC01** |
    | TC15-02 / G2,G3,G5 | Tạo invoice rồi mở link hoặc quét QR được cung cấp | Checkout đọc đúng invoice tương ứng. **BPG-15 AC02** |
    | TC15-03 / G2–G5 | Đối chiếu Dashboard với dữ liệu contract trước/sau pay/withdraw | Tiền và trạng thái hiển thị khớp chain. **BPG-15 AC03** |
    | TC15-04 / G4,G5 | Merchant sở hữu rút invoice Paid/chưa rút; thử sai ví, Unpaid hoặc đã rút | Chỉ điều kiện hợp lệ rút toàn bộ một lần; sai quyền báo rõ, kết quả Withdrawn. **BPG-15 AC04**, EPIC-01 BR05 |
    | TC16-01 / G3,G5 | Mở invoice biết trước, đối chiếu đường đọc Checkout với chain | Dữ liệu đọc trực tiếp blockchain đúng invoice. **BPG-16 AC01** |
    | TC16-02 / G3,G5 | Thử invoice không tồn tại/Unpaid/Paid/Withdrawn; Customer có/không NFT | Chỉ tồn tại/Unpaid được pay; giá sau discount khớp contract. **BPG-16 AC02** |
    | TC16-03 / G3,G5 | Thực hiện approve khi allowance thiếu và pay bằng MetaMask; kiểm form/request/log | Ví xác nhận giao dịch; không thu private key/seed; approve không tự Paid. **BPG-16 AC03**, EPIC-03 BR01, BPG-12 |
    | TC16-04 / G3,G5 | Từ chối ký, sai mạng, không đủ số dư | Lỗi dễ hiểu; không công nhận Paid từ thao tác/giao dịch không thành công. **BPG-16 AC04** |
    | TC17-01 / G1,G5 | API đọc invoice biết trước trên deployment đã bàn giao | Dữ liệu/trạng thái khớp blockchain. **BPG-17 AC01** |
    | TC17-02 / G1,G3,G5 | Nhận receipt/log InvoicePaid từ payment thật của Gateway | Decode đúng contract/invoiceId; dữ liệu payment được xác minh và đối chiếu chain. **BPG-17 AC02** |
    | TC17-03 / G1,G3,G5 | Cấp giao dịch pending, failed, sai contract hoặc invoiceId không khớp | Không công nhận payment/Paid hoặc tạo Receipt từ bằng chứng không hợp lệ. **BPG-17 AC03**, flow bước 4 |
    | TC17-04 / G1,G4,G5 | Xử lý lại cùng Event; kiểm số hành động và Receipt chính thức trước/sau | Không hành động/Receipt trùng. G1 mock chỉ kiểm phần EPIC-03; G4/G5 phải đối chiếu module EPIC-04 thật. **BPG-17 AC04**, BPG-20 |
    | TC18-01 / G1–G5 | Theo dõi từng tx create/approve/pay/withdraw ở Pending và kết quả | Invoice status tách tx status; Pending/approve success không đồng nghĩa Paid. **BPG-18 AC01** |
    | TC18-02 / G2–G5 | Giao dịch thành công; xem hash/explorer và đối chiếu chain | Có hash, link đúng giao dịch/network; trạng thái invoice đúng. **BPG-18 AC02** |
    | TC18-03 / G1–G5 | Gây revert, từ chối ví, sai mạng, RPC không đọc được | Báo lỗi dễ hiểu; RPC lỗi không bị suy diễn thành on-chain failed/Paid. **BPG-18 AC03** |
    | TC18-04 / G5 | Refresh khi pending và sau create/pay/withdraw | Đọc lại chain, trạng thái đúng; không tự gửi payment lần nữa. Cách khôi phục hash theo Q-07. **BPG-18 AC04** |
    
    Kiểm thử tích hợp bổ sung dưới đây đối chiếu ràng buộc liên Epic và output EPIC-03, không bổ sung AC cho Story:
    
    | Test Case | Tiền điều kiện / kiểm tra | Kết quả kỳ vọng và owner phối hợp |
    |---|---|---|
    | TC-X01 / G3,G5 | Allowance thiếu/đủ/dư; balance thiếu; ví không/có/nhiều NFT; giá cần Round Half Up; thực trả dưới/bằng/trên 100 | Approve đúng Gateway khi cần, thu đúng giá contract không thu allowance dư; discount 10% không cộng dồn; một NFT/invoice chỉ khi thực trả >100. EPIC-01/02 cung cấp fixture/kết quả contract; EPIC-03 đối chiếu UI/payment. EPIC-02 BR02–04, BPG-12–14 |
    | TC-X02 / G4,G5 | Chuyển Invoice/Profile và payment đã xác minh cho Document module; xem Receipt | CID mapping đúng invoice/Merchant; Receipt có invoiceId/giá gốc/discount/thực trả/hash đúng dữ liệu lúc trả; không dùng quote hiện tại tái tính. EPIC-03 output B; BPG-19/20 |
    | TC-X03 / G4,G5 | IPFS lỗi khi upload/retrieve hoặc thiếu CID/file sau payment thành công | UI báo lỗi tài liệu, không yêu cầu pay lại, không đổi Paid/Withdrawn hoặc cấm rút vì thiếu Receipt. EPIC-04 BR02, BPG-20/21 |
    | TC-X04 / G4,G5 | Merchant/Customer thực trả xem/tải/lịch sử; ví không liên quan và chữ ký phát lại thử truy cập theo ma trận được duyệt | Chỉ trả dữ liệu đúng quyền; Checkout chỉ có dữ liệu công khai; không lộ plaintext nhạy cảm/khóa. EPIC-04 thực thi RBAC/mã hóa/chống replay, EPIC-03 kiểm giao tiếp. EPIC-04 BR03–04, BPG-21/22 |
    | TC-X05 / G5 | Merchant create → chia sẻ → Customer approve/pay → verify → Receipt/xem theo quyền → Merchant withdraw → refresh | Toàn luồng Sepolia khớp chain, một Receipt chính thức và đủ bằng chứng hash/UI/lỗi. EPIC-03 mục hoàn thành; EPIC-05 US-18/19/20 |
    
    Kiểm thử local/unit dùng dữ liệu có kiểm soát cho lỗi và verifier; E2E MetaMask/Sepolia và Document module thật cho tích hợp. Không cần ép lỗi phụ thuộc RPC công cộng để thay thế phép thử có kiểm soát; ghi rõ môi trường từng kết quả. Backend đã có pytest trong dependencies; frontend chưa có test runner, không tự chọn framework. Dùng `npm run lint`/`npm run build` trong frontend và `python -m pytest` trong backend khi đã có test tương ứng; các lệnh này chưa chạy trong nhiệm vụ lập kế hoạch. Không áp coverage, số test hoặc confirmations cố định mới.
    
    ## 6. Blockers và TBD
    
    Giữ nguyên Q-ID từ [Integration Contracts §7](architecture/integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận); trạng thái hiện tại chưa giải quyết, không tự chọn phương án kỹ thuật.
    
    | Tham chiếu / mức | Quyết định hoặc bàn giao cần có | Owner cần xác nhận / công việc bị chặn |
    |---|---|---|
    | Q-01 / blocker | Stack/version, owner, phê duyệt interface theo BPG-31 | Nhóm bốn thành viên / G0, phần triển khai phụ thuộc stack |
    | Q-02 / blocker | ABI/signature/Event fields, địa chỉ deployment, network/RPC/explorer, môi trường BPG-32 | EPIC-01/02 và phụ trách môi trường / tích hợp thật G1–G5 |
    | Q-03 / blocker | Decimals/units, mapping Round Half Up, quote theo Customer, nguồn dữ liệu giá/Customer tại thời điểm payment | EPIC-01/02/03/04 / tổng tiền G2, pay G3, Receipt G4 |
    | Q-04 / blocker | API method/path/schema/error/auth nội bộ và cách theo dõi tx | EPIC-03/04 / API và tích hợp G1–G4 |
    | Q-05 / major | Phân vai đọc trực tiếp Checkout và Payment API, đồng bộ khi lệch dữ liệu | EPIC-03 / hoàn thiện G3; không tự chuyển thành API-only |
    | Q-06 / blocker | Định danh chống trùng, nơi giữ trạng thái, ack/khôi phục sau restart hoặc upload lỗi | EPIC-03/04 / nghiệm thu BPG-17 AC04 ở G4/G5; không tự chọn queue/database/retry count |
    | Q-07 / major | Lấy invoiceId, đọc danh sách Merchant, lookup trạng thái/hash khi refresh | EPIC-01/03 / G2/G4 và TC18-04 |
    | Q-08 / blocker | Document permissions, dữ liệu công khai, chữ ký/challenge/chống replay, CID mapping và thứ tự upload/link | EPIC-04 phối hợp 03 / G4; không áp mặc định AES hoặc TTL đang hoãn |
    | Q-09 / major | Phạm vi UI/owner lịch sử hóa đơn và xem/tải theo quyền | EPIC-03/04 / hoàn tất G4; không mở lịch sử giao dịch chi tiết |
    | Q-10 / major | Story/AC ngoài EPIC-03, BPG-32 và rubric gốc chưa cung cấp | BA/EPIC-05/06 / chứng nhận toàn dự án, không chặn truy vết 16 AC EPIC-03 đã có |
    
    Effort, lịch triển khai, người nhận từng task và đường dẫn module mới: **TBD**. Cần nhóm xác nhận khi lên lịch; kế hoạch này không tạo cam kết tiến độ. Chỉ phần phụ thuộc quyết định đang thiếu bị chặn, không coi mọi TBD là lý do dừng toàn bộ công việc độc lập.
    
    ## 7. Risks và cách kiểm soát — Proposed
    
    | Rủi ro | Ảnh hưởng | Kiểm soát dự kiến trong phạm vi EPIC-03 |
    |---|---|---|
    | Artifact/interface thay đổi sau mock | UI/API lệch ABI hoặc schema | G0 ghi phiên bản và owner; đối chiếu lại khi nhận deployment thật, chạy lại case bị ảnh hưởng |
    | Sai đơn vị tiền hoặc quote khác giá lúc trả | Tổng invoice/approve/Receipt sai | Giải quyết Q-03; lấy giá contract và dữ liệu payment lịch sử đã xác minh; không tính discount độc lập |
    | Event lặp hoặc lỗi giữa xác minh và tạo Receipt | Trùng hoặc thiếu biên lai | Chốt Q-06 và kiểm TC17-04/TC-X03; không tuyên bố exactly-once hoặc thêm backfill nâng cao |
    | Hai đường đọc chain/API tạm khác nhau, refresh mất ngữ cảnh tx | Paid sai hoặc gửi pay lại | Làm rõ Q-05/07, kiểm receipt và chain; không xác nhận bằng local UI state |
    | Sepolia/RPC hoặc token/gas thử nghiệm chưa sẵn sàng | Chậm tích hợp/demo | Nhận môi trường/ví test từ owner BPG-32/EPIC-02; tách test mock khỏi bằng chứng thật; không mở faucet/mainnet |
    | Rò secret hoặc bỏ qua quyền tài liệu | Lộ tài liệu/credentials | Không thu khóa/seed, không đưa secret vào VITE_* hoặc minh chứng; tích hợp kiểm quyền EPIC-04, test TC-X04 |
    | Nhầm scaffold/Draft với quyết định đã duyệt; mở rộng On Hold | Rework hoặc vượt scope | Giữ Confirmed/Proposed/TBD, dùng BR/AC nguồn; chuyển vấn đề ngoài Epic đến owner, không tự sửa |
    
    ## 8. Review và giới hạn bàn giao kế hoạch
    
    Đã đối chiếu kế hoạch với AGENTS.md và 15 tài liệu nguồn: cả 16 AC của BPG-15–18 có test truy vết; giai đoạn có đầu vào/deliverable và không chuyển trách nhiệm Epic khác sang EPIC-03. Phạm vi và trạng thái tiền/payment/documents nhất quán với bốn tài liệu Phase 3. Không có quyết định kỹ thuật TBD nào được coi là đã chốt.
    
    Đây là kết quả review tài liệu, không phải test PASS của hệ thống. Chưa code, chưa chạy unit/E2E/testnet hoặc xác nhận hoàn thành BPG-31. Muốn nghiệm thu EPIC-03 cần kết quả thực theo toàn bộ AC hiện hành, minh chứng và review nhóm; chưa thể chứng nhận 100 AC toàn dự án khi bộ nguồn chỉ cung cấp 16 AC Story EPIC-03.
    ✓ • 275ms

## Activity

    $ rg --files -g '!package-lock.json' -g '!node_modules/**' -g '!**/node_modules/**' -g '!**/.git/**'; git status --short; Get-Content -LiteralPath frontend/package.json,frontend/src/App.jsx,frontend/src/main.jsx,frontend/vite.config.js,frontend/eslint.config.js,backend/app/main.py,backend/requirements.txt,contracts/package.json,contracts/hardhat.config.ts,contracts/contracts/Counter.sol,contracts/test/Counter.ts,frontend/.env.example,backend/.env.example,contracts/.env.example,.gitignore -Encoding UTF8
    README.md
    frontend\vite.config.js
    frontend\src\main.jsx
    frontend\src\index.css
    frontend\src\assets\vite.svg
    frontend\src\assets\react.svg
    frontend\src\assets\hero.png
    frontend\src\App.jsx
    frontend\src\App.css
    frontend\README.md
    frontend\public\icons.svg
    frontend\public\favicon.svg
    frontend\package.json
    frontend\index.html
    frontend\eslint.config.js
    frontend\.env.example
    docs\local\requirements\US12-BPG-18.md
    docs\local\requirements\US11-BPG-17.md
    docs\local\requirements\US10-BPG-16.md
    docs\local\requirements\US09-BPG-15.md
    docs\local\requirements\EPIC-03.md
    docs\local\implementation-plan.md
    docs\local\dependencies\EPIC-06.md
    docs\local\dependencies\EPIC-05.md
    docs\local\dependencies\EPIC-04.md
    docs\local\dependencies\EPIC-02.md
    docs\local\dependencies\EPIC-01.md
    docs\local\dependencies\BPG-31.md
    docs\local\business-rules.md
    AGENTS.md
    docs\local\architecture\system-architecture.md
    docs\local\architecture\payment-workflow.md
    docs\local\architecture\integration-contracts.md
    backend\requirements.txt
    backend\app\main.py
    backend\.env.example
    contracts\tsconfig.json
    contracts\test\Counter.ts
    contracts\scripts\send-op-tx.ts
    contracts\README.md
    contracts\package.json
    contracts\ignition\modules\Counter.ts
    contracts\hardhat.config.ts
    contracts\contracts\Counter.t.sol
    contracts\contracts\Counter.sol
    contracts\CLAUDE.md
    contracts\AGENTS.md
    contracts\.env.example
    ?? AGENTS.md
    ?? docs/
    {
      "name": "frontend",
      "private": true,
      "version": "0.0.0",
      "type": "module",
      "scripts": {
        "dev": "vite",
        "build": "vite build",
        "lint": "eslint .",
        "preview": "vite preview"
      },
      "dependencies": {
        "react": "^19.3.1",
        "react-dom": "^19.3.1"
      },
      "devDependencies": {
        "@eslint/js": "^10.0.1",
        "@types/react": "^19.3.0",
        "@types/react-dom": "^19.3.0",
        "@vitejs/plugin-react": "^6.3.0",
        "eslint": "^10.15.0",
        "eslint-plugin-react-hooks": "^7.1.1",
        "eslint-plugin-react-refresh": "^0.5.8",
        "globals": "^17.14.0",
        "vite": "^8.4.0"
      }
    }
    import { useState } from 'react'
    import heroImg from './assets/hero.png'
    import reactLogo from './assets/react.svg'
    import viteLogo from './assets/vite.svg'
    import './App.css'
    
    function App() {
      const [count, setCount] = useState(0)
    
      return (
        <>
          <section id="center">
            <div className="hero">
              <img src={heroImg} className="base" width="170" height="179" alt="" />
              <img src={reactLogo} className="framework" alt="React logo" />
              <img src={viteLogo} className="vite" alt="Vite logo" />
            </div>
            <div>
              <h1>Get started</h1>
              <p>
                Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
              </p>
            </div>
            <button
              type="button"
              className="counter"
              onClick={() => setCount((count) => count + 1)}
            >
              Count is {count}
            </button>
          </section>
    
          <div className="ticks"></div>
    
          <section id="next-steps">
            <div id="docs">
              <svg className="icon" role="presentation" aria-hidden="true">
                <use href="/icons.svg#documentation-icon"></use>
              </svg>
              <h2>Documentation</h2>
              <p>Your questions, answered</p>
              <ul>
                <li>
                  <a href="https://vite.dev/" target="_blank">
                    <img className="logo" src={viteLogo} alt="" />
                    Explore Vite
                  </a>
                </li>
                <li>
                  <a href="https://react.dev/" target="_blank">
                    <img className="button-icon" src={reactLogo} alt="" />
                    Learn more
                  </a>
                </li>
              </ul>
            </div>
            <div id="social">
              <svg className="icon" role="presentation" aria-hidden="true">
                <use href="/icons.svg#social-icon"></use>
              </svg>
              <h2>Connect with us</h2>
              <p>Join the Vite community</p>
              <ul>
                <li>
                  <a href="https://github.com/vitejs/vite" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#github-icon"></use>
                    </svg>
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="https://chat.vite.dev/" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#discord-icon"></use>
                    </svg>
                    Discord
                  </a>
                </li>
                <li>
                  <a href="https://x.com/vite_js" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#x-icon"></use>
                    </svg>
                    X.com
                  </a>
                </li>
                <li>
                  <a href="https://bsky.app/profile/vite.dev" target="_blank">
                    <svg
                      className="button-icon"
                      role="presentation"
                      aria-hidden="true"
                    >
                      <use href="/icons.svg#bluesky-icon"></use>
                    </svg>
                    Bluesky
                  </a>
                </li>
              </ul>
            </div>
          </section>
    
          <div className="ticks"></div>
          <section id="spacer"></section>
        </>
      )
    }
    
    export default App
    import { StrictMode } from 'react'
    import { createRoot } from 'react-dom/client'
    import './index.css'
    import App from './App.jsx'
    
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
    import react from '@vitejs/plugin-react'
    import { defineConfig } from 'vite'
    
    // https://vite.dev/config/
    export default defineConfig({
      plugins: [react()],
    })
    import js from '@eslint/js'
    import globals from 'globals'
    import reactHooks from 'eslint-plugin-react-hooks'
    import reactRefresh from 'eslint-plugin-react-refresh'
    import { defineConfig, globalIgnores } from 'eslint/config'
    
    export default defineConfig([
      globalIgnores(['dist']),
      {
        files: ['**/*.{js,jsx}'],
        extends: [
          js.configs.recommended,
          reactHooks.configs.flat.recommended,
          reactRefresh.configs.vite,
        ],
        languageOptions: {
          globals: globals.browser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
      },
    ])
    
    from fastapi import FastAPI
    
    app = FastAPI(title="Blockchain Payment Gateway API")
    
    @app.get("/health")
    def health():
        return {"status": "ok"}
    fastapi[standard]
    web3
    python-dotenv
    httpx
    reportlab
    cryptography
    pytest
    {
      "name": "contracts",
      "version": "1.0.0",
      "type": "module",
      "devDependencies": {
        "@nomicfoundation/hardhat-ethers": "^4.2.2",
        "@nomicfoundation/hardhat-ignition": "^3.1.10",
        "@nomicfoundation/hardhat-toolbox-mocha-ethers": "^4.0.0",
        "@types/chai": "^5.2.3",
        "@types/chai-as-promised": "^8.0.2",
        "@types/mocha": "^10.0.10",
        "@types/node": "^22.20.7",
        "chai": "^6.3.0",
        "ethers": "^6.17.0",
        "forge-std": "github:foundry-rs/forge-std#v1.17.0",
        "hardhat": "^3.22.0",
        "mocha": "^12.0.3",
        "typescript": "~6.0.3"
      }
    }
    import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
    import { configVariable, defineConfig } from "hardhat/config";
    
    export default defineConfig({
      plugins: [hardhatToolboxMochaEthersPlugin],
      solidity: {
        profiles: {
          default: {
            version: "0.8.34",
          },
          production: {
            version: "0.8.34",
            settings: {
              optimizer: {
                enabled: true,
                runs: 200,
              },
            },
          },
        },
      },
      networks: {
        hardhatMainnet: {
          type: "edr-simulated",
          chainType: "l1",
        },
        hardhatOp: {
          type: "edr-simulated",
          chainType: "op",
        },
        sepolia: {
          type: "http",
          chainType: "l1",
          url: configVariable("SEPOLIA_RPC_URL"),
          accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
        },
      },
    });
    // SPDX-License-Identifier: UNLICENSED
    pragma solidity ^0.8.34;
    
    contract Counter {
      uint public x;
    
      event Increment(uint by);
    
      function inc() public {
        x++;
        emit Increment(1);
      }
    
      function incBy(uint by) public {
        require(by > 0, "incBy: increment should be positive");
        x += by;
        emit Increment(by);
      }
    }
    import { expect } from "chai";
    import { network } from "hardhat";
    
    const { ethers } = await network.create();
    
    describe("Counter", function () {
      it("Should emit the Increment event when calling the inc() function", async function () {
        const counter = await ethers.deployContract("Counter");
    
        await expect(counter.inc()).to.emit(counter, "Increment").withArgs(1n);
      });
    
      it("The sum of the Increment events should match the current value", async function () {
        const counter = await ethers.deployContract("Counter");
        const deploymentBlockNumber = await ethers.provider.getBlockNumber();
    
        // run a series of increments
        for (let i = 1; i <= 10; i++) {
          await counter.incBy(i);
        }
    
        const events = await counter.queryFilter(
          counter.filters.Increment(),
          deploymentBlockNumber,
          "latest",
        );
    
        // check that the aggregated events match the current value
        let total = 0n;
        for (const event of events) {
          total += event.args.by;
        }
    
        expect(await counter.x()).to.equal(total);
      });
    });
    VITE_CHAIN_ID=11155111
    VITE_API_BASE_URL=http://localhost:8000
    VITE_PAYMENT_GATEWAY_ADDRESS=
    VITE_MYUSD_ADDRESS=
    VITE_LOYALTY_NFT_ADDRESS=
    SEPOLIA_RPC_URL=
    PAYMENT_GATEWAY_ADDRESS=
    MYUSD_ADDRESS=
    LOYALTY_NFT_ADDRESS=
    PINATA_JWT=
    PINATA_GATEWAY=
    SEPOLIA_RPC_URL=
    SEPOLIA_PRIVATE_KEY=
    
    # Node.js
    **/node_modules/
    **/dist/
    
    # Python
    **/.venv/
    **/__pycache__/
    **/.pytest_cache/
    *.pyc
    
    # Hardhat
    **/artifacts/
    **/cache/
    **/coverage/
    
    # Environment and secrets
    **/.env
    **/.env.*
    !**/.env.example
    
    # Operating system
    .DS_Store
    Thumbs.db
    ✓ • 389ms

## Activity

    $ Get-Content -LiteralPath docs/local/business-rules.md,docs/local/architecture/system-architecture.md,docs/local/architecture/payment-workflow.md -Encoding UTF8
    # Phase 3 — Business Rules của EPIC-03
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-BR / Tổng hợp quy tắc hiện hành |
    | Phiên bản / trạng thái | 0.1 / Draft, chờ review BPG-31 |
    | Ngày / owner | 2026-11-29 / Vai trò phân tích EPIC-03; người phụ trách TBD |
    | Upstream | Snapshot 11 file Phase 1–2 trong hai thư mục nguồn; nguồn không ghi version |
    | Change log | 0.1: tổng hợp BR/AC, phạm vi và truy vết; không tạo BR/AC mới |
    
    ## 1. Căn cứ và cách đọc
    
    **Confirmed** = được tài liệu nguồn nêu rõ, không có nghĩa đã triển khai hoặc đã kiểm thử. **Proposed** = phương án kỹ thuật chưa được nhóm chấp thuận. **TBD** = chưa có quyết định/interface đủ chi tiết. Các BR/AC dưới đây giữ nguyên ID theo từng Epic/Story, không đánh số lại.
    
    Đã đọc toàn bộ nguồn:
    
    - [EPIC-03 / BPG-7](requirements/EPIC-03.md); [US-09 / BPG-15](requirements/US09-BPG-15.md); [US-10 / BPG-16](requirements/US10-BPG-16.md); [US-11 / BPG-17](requirements/US11-BPG-17.md); [US-12 / BPG-18](requirements/US12-BPG-18.md).
    - [EPIC-01 / BPG-1](dependencies/EPIC-01.md); [EPIC-02 / BPG-6](dependencies/EPIC-02.md); [EPIC-04 / BPG-8](dependencies/EPIC-04.md); [EPIC-05 / BPG-9](dependencies/EPIC-05.md); [EPIC-06 / BPG-10](dependencies/EPIC-06.md); [BPG-31](dependencies/BPG-31.md).
    
    Jira ID lấy từ nguồn, không suy diễn URL Jira. Các file Word/Excel và Story ngoài EPIC-03 chỉ được nguồn nhắc tới, không được cung cấp trong hai thư mục; không xác nhận trực tiếp nội dung của chúng.
    
    ## 2. Quy tắc EPIC-03 và truy vết AC — Confirmed
    
    | Nguồn | Quy tắc / hành vi theo nguồn | Tác động thiết kế |
    |---|---|---|
    | EPIC-03 BR01; BPG-16 AC03 | MetaMask kết nối và ký; không thu Private Key/Seed Phrase | UI yêu cầu ví ký, không nhận secret |
    | EPIC-03 BR02; BPG-17 AC01–03 | Blockchain là nguồn chính; Web3.py chỉ đồng bộ Paid sau xác minh giao dịch thành công, đúng contract/invoiceId | Không xác nhận bằng thao tác UI hoặc tx hash đơn lẻ |
    | BPG-15 AC01 | Merchant nhập Order ID, mặt hàng, số lượng, đơn giá; tổng số lượng × đơn giá khớp số tiền hóa đơn | Kiểm tra tổng trước createInvoice; quy ước biểu diễn tiền còn TBD |
    | BPG-15 AC02–03 | Link hoặc QR dẫn đúng Checkout; số tiền/trạng thái đọc từ contract | Không bắt buộc đồng thời cả link và QR |
    | BPG-15 AC04 | Chỉ ví Merchant hợp lệ rút tiền; sai quyền báo rõ | UI phản ánh quyền, contract vẫn thực thi quyền |
    | BPG-16 AC01–02 | Checkout đọc trực tiếp blockchain; chỉ hóa đơn tồn tại, Unpaid được thanh toán; số phải trả theo contract | Không lấy giá hiển thị làm quyết định thu tiền |
    | BPG-16 AC04; BPG-18 AC03 | Từ chối ký, sai mạng, thiếu số dư, revert, RPC lỗi phải có thông báo rõ; không tự gán Paid | Lỗi giao dịch tách khỏi trạng thái hóa đơn |
    | BPG-17 AC04 | Xử lý lại cùng Event không tạo biên lai/hành động trùng | Phối hợp chống trùng với EPIC-04 |
    | BPG-18 AC01–02 | Unpaid/Paid/Withdrawn tách khỏi Pending/thành công/thất bại hoặc từ chối; hash khi có và explorer | Approve thành công không đồng nghĩa invoice Paid |
    | BPG-18 AC04 | Refresh lấy lại trạng thái on-chain đúng, không thanh toán lặp | Đọc lại thay vì khôi phục Paid từ dữ liệu UI |
    
    ## 3. Quy tắc và ràng buộc liên Epic — Confirmed
    
    | Nguồn | Ràng buộc áp dụng cho EPIC-03 |
    |---|---|
    | EPIC-01 BR01–02; BPG-2/BPG-5 | Sepolia; invoiceId duy nhất; Order ID không trùng trong cùng Merchant; tiền >0; Merchant bất biến |
    | EPIC-01 BR03; BPG-2–4 | Unpaid → Paid → Withdrawn; không sửa/xóa/hủy hoặc thanh toán trùng |
    | EPIC-01 BR04–05; BPG-4 | Phí dịch vụ 0%; người gửi trả gas ETH; Merchant sở hữu rút toàn bộ MyUSD thực thu một lần sau Paid |
    | EPIC-02 BR01; BPG-11/12 | MyUSD ERC-20 thử nghiệm; balance/allowance đủ; approve đúng PaymentGateway; transferFrom chỉ lấy đúng tiền phải trả, không thu allowance dư |
    | EPIC-02 BR02/04; BPG-14 | NFT hợp lệ có trước thanh toán giảm 10%, không cộng dồn; contract quyết định tiền; Round Half Up tới hai chữ số thập phân |
    | EPIC-02 BR03; BPG-13 | Mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD được mint một NFT; bằng/dưới 100 hoặc thất bại không mint |
    | EPIC-04 BR01–02; BPG-19–21 | Invoice/Profile/Receipt mapping CID đúng; một biên lai chính thức mỗi hóa đơn Paid; IPFS lỗi không đổi kết quả thanh toán, không chặn Paid/Withdrawn |
    | EPIC-04 BR03–04; BPG-22 | Mã hóa dữ liệu nhạy cảm trước IPFS, Receipt PDF được mã hóa; không công khai khóa; quyền theo ví/vai trò/quan hệ tài nguyên, xác minh chữ ký và chống phát lại |
    | BPG-31; EPIC-04 output cho EPIC-03 | Checkout được đọc thông tin công khai cần thiết trước thanh toán; tài liệu riêng tư phải qua kiểm quyền |
    | EPIC-05, US-17–20 / BPG-23–26 | Cung cấp luồng và bằng chứng để kiểm thử BR/AC, tích cực/tiêu cực, E2E và tích hợp; không suy diễn AC chi tiết chưa có |
    | EPIC-06 BR01–02, US-21–24 / BPG-27–30 | Cung cấp minh chứng thực tế cho báo cáo/demo; định dạng Word/slide thuộc EPIC-06, không biến thành yêu cầu UI |
    
    ## 4. Phạm vi MVP và ngoài phạm vi
    
    **MVP EPIC-03 (Confirmed):** Dashboard createInvoice, link hoặc QR, đọc trạng thái và withdraw; Checkout MetaMask, đọc tiền/discount/balance/allowance/NFT và approve khi cần, payInvoice; Web3.py Payment API + InvoicePaid listener xác minh/chống trùng; hiển thị trạng thái/lỗi/hash/explorer, refresh. Tích hợp giao nhận Invoice JSON, dữ liệu thanh toán đã xác minh, lịch sử tài liệu và xem/tải theo quyền với EPIC-04 (EPIC-03 output A–C; BPG-15–22).
    
    Receipt PDF, IPFS, mã hóa, RBAC và mint/discount on-chain là dependency MVP do Epic chủ quản thực hiện, không chuyển sang EPIC-03. Lịch sử hóa đơn Customer phục vụ truy xuất tài liệu (BPG-21) vẫn cần tích hợp; không đồng nhất với lịch sử giao dịch chi tiết đang On Hold của BPG-18.
    
    **Ngoài MVP / On Hold theo nguồn:** tìm kiếm/lọc/phân trang, tải QR PNG, thống kê nâng cao (BPG-15); tối ưu Checkout nâng cao (BPG-16); bắt buộc đúng 2 confirmations, checkpoint/backfill/reorg nâng cao (BPG-17); lịch sử giao dịch chi tiết, phí gas trên UI, dropped/replaced nâng cao (BPG-18). Không áp đặt giới hạn Order ID/số tiền/độ chính xác đang hoãn, cấm Merchant tự trả, rút từng phần/hàng loạt, refund/tranh chấp/escrow, mainnet/fiat/tiền thật (EPIC-01). Không thêm faucet/burn, soulbound/marketplace, ưu đãi tùy chỉnh (EPIC-02). Không bắt buộc retry IPFS đúng 3 lần, Receipt status chi tiết, TTL nonce/session cố định, xoay khóa nâng cao (EPIC-04). Không thêm số lượng test/diễn tập, CI/CD nâng cao, số sơ đồ/slide hoặc chuẩn định dạng đang hoãn (EPIC-05/06).
    
    ## 5. Đối chiếu Phase 3
    
    | Kiểm tra | Kết quả / giới hạn |
    |---|---|
    | BPG-15 AC01–04 | PASS về truy vết thiết kế: §2; [kiến trúc](architecture/system-architecture.md) §3; [workflow](architecture/payment-workflow.md) §2/4 |
    | BPG-16 AC01–04 | PASS về truy vết thiết kế: §2; workflow §3/6 |
    | BPG-17 AC01–04 | PASS về truy vết thiết kế: §2; [integration](architecture/integration-contracts.md) §2–6; workflow §3/5 |
    | BPG-18 AC01–04 | PASS về truy vết thiết kế: §2; workflow §6 |
    | Ranh giới, tiền, trạng thái, IPFS giữa 4 file | PASS về đối chiếu nội dung: cùng nguồn on-chain, cùng owner và không lấy IPFS làm điều kiện Paid |
    | ABI/API/schema/quyền triển khai cụ thể | BLOCKED: thiếu bàn giao; danh sách Q-01–Q-10 tại integration §7 |
    | Xác minh implementation, testnet, toàn bộ 100 AC | N/A cho implementation; BLOCKED cho 100 AC: chỉ có 16 AC Story EPIC-03 trong bộ nguồn |
    
    Không phát hiện BR/AC hiện hành mâu thuẫn trực tiếp trong 11 file. Có điểm cần làm rõ: Checkout đọc trực tiếp so với qua API; phân chia chống trùng listener/Receipt; lịch sử tài liệu so với lịch sử giao dịch On Hold. Phân tích và phương án ở Q-05/06/09, chưa coi là quyết định nhóm. BPG-31 nhắc 17 BR/100 AC nhưng bộ nguồn này chỉ có 17 BR đánh số ở Epic và 16 AC của bốn Story; không thể chứng nhận toàn bộ AC liên Epic.
    
    Trạng thái bàn giao là **Draft có truy vết**, chưa đủ căn cứ xác nhận BPG-31 DoD01/03/04 hoặc nghiệm thu chức năng. Không sửa nguồn, không lập Implementation Plan.
    # Phase 3 — System Architecture
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-ARCH / Kiến trúc EPIC-03 và ranh giới tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò kiến trúc EPIC-03; cá nhân TBD |
    | Nguồn / upstream | Toàn bộ 11 file được liệt kê tại [business-rules](../business-rules.md) §1; nguồn không ghi version |
    | Change log | 0.1: kiến trúc logic và dependencies theo BR/AC hiện hành |
    
    Confirmed/Proposed/TBD theo [quy ước](../business-rules.md#1-căn-cứ-và-cách-đọc). Đây là thiết kế theo nguồn, chưa xác minh hệ thống đang chạy hoặc deployment.
    
    ## 1. Tech Stack
    
    | Thành phần | Confirmed theo nguồn | Proposed trong BPG-31 | Chưa thống nhất / TBD |
    |---|---|---|---|
    | Network / contract | Ethereum Sepolia; PaymentGateway bằng Solidity (EPIC-01 mục tiêu); MyUSD ERC-20, Loyalty ERC-721 (EPIC-02) | Hardhat, OpenZeppelin | Version, build/deployment tooling, ABI, addresses |
    | Frontend / ví | DApp Dashboard/Checkout; MetaMask ký (EPIC-03 BR01) | React, Vite, ethers.js | Nhóm chấp thuận, versions, URL và cấu hình |
    | Payment backend | Web3.py, Python theo công nghệ Web3.py của BPG-17 | FastAPI | Framework API, versions, RPC provider/URL, hosting |
    | Documents / IPFS | IPFS, Invoice JSON, Receipt PDF, mã hóa và RBAC (EPIC-04) | Pinata, AES-256-GCM | PDF tooling, pinning/gateway, khóa và mapping storage |
    | Token config | MyUSD thử nghiệm; Round Half Up 2 chữ số (EPIC-02) | 18 decimals; supply 10 triệu; cấp 10.000 MYUSD/ví | Token decimals/supply/cấp thử nghiệm thực tế |
    
    Không suy diễn decimals của token bằng độ chính xác làm tròn giá. Solidity được nêu trong EPIC-01; toàn bộ gói stack BPG-31 vẫn chưa có bằng chứng bốn thành viên chấp thuận (DoD01). Không chọn thêm database, queue hoặc cơ chế hosting.
    
    ## 2. Kiến trúc logic
    
    Sơ đồ thể hiện trách nhiệm **Confirmed** theo EPIC-01–04/BPG-31, không thể hiện stack hay deployment đã được phê duyệt. Giao thức nội bộ/API chi tiết còn TBD.
    
    ```mermaid
    flowchart LR
      M[Merchant] --> UI
      C[Customer] --> UI
      subgraph E3[EPIC-03 - BPG-7]
        UI[Dashboard / Checkout]
        API[Web3.py Payment API]
        L[InvoicePaid Listener / verifier]
      end
      W[MetaMask]
      R[Sepolia RPC - provider TBD]
      subgraph CH[Sepolia]
        P[PaymentGateway - EPIC-01]
        T[MyUSD ERC-20 - EPIC-02]
        N[Loyalty NFT - EPIC-02]
      end
      subgraph E4[EPIC-04 - BPG-8]
        D[Document Interface / RBAC / encryption]
        PDF[Receipt PDF]
        MAP[CID mapping - storage TBD]
        I[IPFS]
      end
      UI -->|yeu cau ky| W
      W -->|gui giao dich qua provider| R
      UI -->|doc truc tiep - BPG-16 AC01| R
      UI -->|doc invoice / trang thai| API
      API -->|doc on-chain| R
      L -->|receipt / logs| R
      R --> P
      P -->|transferFrom| T
      P -->|kiem tra NFT / mint| N
      UI -->|Invoice / Profile / xem tai theo quyen| D
      L -->|payment da xac minh| PDF
      PDF --> D
      D --> MAP
      D -->|upload / retrieve| I
    ```
    
    UI có đường đọc trực tiếp theo BPG-16 AC01 và Payment API theo BPG-17 AC01. Cách điều phối hai đường là **Proposed** ở Q-05, không tự loại bỏ một AC. Blockchain là nguồn chính ở cả hai đường.
    
    ## 3. Vai trò và ranh giới
    
    | Thành phần / owner | Trách nhiệm Confirmed | Ranh giới |
    |---|---|---|
    | Dashboard, Checkout / EPIC-03 | Nhập/tính tổng mặt hàng, link/QR, wallet, approve/pay/withdraw, trạng thái/lỗi, tích hợp tài liệu; BPG-15/16/18 | Không tự quyết định discount, Paid hoặc quyền tài liệu |
    | MetaMask / ví người dùng | Ký giao dịch; ký chứng minh quyền ví khi truy xuất tài liệu; EPIC-03 BR01, BPG-22 | EPIC-03 không thu khóa/seed; ký thông điệp không đồng nghĩa thanh toán |
    | PaymentGateway / EPIC-01 | Vòng đời hóa đơn, quyền rút, thu đúng tiền, trả dữ liệu và InvoicePaid; BPG-2–5 | Contract thực thi invariant; UI chỉ phản ánh |
    | MyUSD, Loyalty / EPIC-02 phối hợp EPIC-01 | Balance/allowance, transferFrom, ưu đãi và mint; BPG-11–14 | Frontend đọc/approve, không mint hoặc tự tính số thu thay contract |
    | Payment API, verifier/listener / EPIC-03 | Đọc blockchain, xác minh đúng contract/invoiceId/thành công, dữ liệu payment đã xác minh và chống trùng; BPG-17 | Không sở hữu module tạo PDF, khóa mã hóa hoặc CID mapping |
    | Document Interface / EPIC-04 | Invoice/Profile upload, Receipt, CID, lịch sử Customer, kiểm quyền, ký ví/chống replay, mã hóa/giải mã; BPG-19–22 | CID không chứng minh quyền; không quyết định Paid |
    | EPIC-05 / BPG-9 | Kiểm thử tích hợp, bảo mật và bằng chứng BPG-23–26 | Không thay đổi BR/AC để đáp ứng thiết kế |
    | EPIC-06 / BPG-10 | Báo cáo, slide, demo và minh chứng BPG-27–30 | BPG-31 là thiết kế đầu dự án, không thay báo cáo US-21 |
    
    ## 4. Dependencies và trust boundaries
    
    | Quan hệ | Đầu vào cần bàn giao | Ảnh hưởng khi thiếu |
    |---|---|---|
    | EPIC-01 → 03 | ABI/address, invoice/status/read-price interface, InvoicePaid; BPG-2–5 | Chưa tích hợp contract thực |
    | EPIC-02 → 01/03 | Token/NFT ABI/address, decimals, quy ước tiền/NFT; BPG-11–14 | Chưa bảo đảm approve/giá hiển thị khớp chain |
    | EPIC-03 → 04 | Invoice data và payment đã xác minh; BPG-15/17 | Chưa tạo/link tài liệu và Receipt đúng |
    | EPIC-04 → 03 | Document API/schema, ma trận quyền, ký ví/CID; BPG-19–22 | Chưa tích hợp xem/tải/lịch sử tài liệu |
    | EPIC-03 → 05/06 | DApp/API và bằng chứng hash/trạng thái/lỗi | Chưa kiểm thử/demo thực tế |
    | BPG-31 / BPG-32 → các Epic | Đồng thuận stack/interface; môi trường BPG-32 chưa có tài liệu | Chưa chốt topology, RPC, URLs hoặc chạy thực |
    
    Browser và request là đầu vào chưa xác minh. Contract chịu trách nhiệm quyền tiền; Web3.py kiểm tra bằng chứng on-chain trước phát dữ liệu payment; Document module kiểm tra ví và quan hệ tài nguyên trước trả plaintext. RPC lỗi là chưa đọc được bằng chứng, không phải chứng cứ giao dịch thất bại. Các ranh giới này diễn giải EPIC-03 BR01–02, BPG-17 AC03 và EPIC-04 BR03–04, không bổ sung chính sách nghiệp vụ.
    
    ## 5. Chất lượng, vận hành và quyết định còn mở
    
    | Yêu cầu nguồn | Thành phần đáp ứng trong thiết kế | Giới hạn |
    |---|---|---|
    | BPG-17 AC03–04 | Verifier đúng contract/invoiceId/thành công; listener phối hợp Receipt chống trùng | Khóa chống trùng, lưu bền, retry chưa chốt Q-06 |
    | BPG-18 AC01–04 | UI tách trạng thái, hash/explorer, đọc lại khi refresh | Chưa chốt lỗi wire/API hoặc tx lookup Q-04/07 |
    | BPG-22 | Document RBAC, mã hóa và ký ví/chống replay | Ma trận quyền, challenge/session/khóa TBD Q-08 |
    | EPIC-04 BR02 | Tách kết quả payment khỏi upload IPFS | Cơ chế khôi phục lỗi tài liệu TBD, không bắt buộc retry 3 lần |
    | EPIC-05 mục hoàn thành | Bằng chứng testnet và demo mục tiêu 0 lỗi, rubric tối đa 1 | Đây không phải SLA production; không có NFR throughput/latency/SLA trong nguồn |
    
    **Proposed — phương án cần review:** giữ đường đọc trực tiếp Checkout và dùng Payment API cho kết quả đã xác minh (Q-05); phối hợp định danh xử lý payment/Receipt giữa EPIC-03/04 (Q-06). Lý do, lựa chọn cần nhóm quyết định và tác động nằm tại [integration §7](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa có quyết định kỹ thuật được chấp thuận để ghi nhận như ADR accepted.
    
    Deployment chỉ xác nhận network Sepolia theo yêu cầu. Frontend/API hosting, process listener, môi trường, secrets RPC và nơi lưu mapping đều TBD theo BPG-31/32. Không có bằng chứng service đang deployed. Đối chiếu nội dung kiến trúc với BR/AC: PASS trong phạm vi thiết kế; sẵn sàng tích hợp/triển khai: BLOCKED bởi Q-01–Q-08. Xem kết quả tổng hợp tại [business-rules §5](../business-rules.md#5-đối-chiếu-phase-3).
    # Phase 3 — Payment Workflow
    
    | Thuộc tính | Giá trị |
    |---|---|
    | Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
    | Version / trạng thái / ngày | 0.1 / Draft / 2026-11-29 |
    | Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
    | Nguồn / upstream | [11 nguồn Phase 1–2](../business-rules.md#1-căn-cứ-và-cách-đọc), không ghi version |
    | Change log | 0.1: luồng Merchant/Customer, verification, Receipt và ngoại lệ |
    
    Confirmed/Proposed/TBD theo [business-rules](../business-rules.md). Luồng dưới đây mô tả hành vi **Confirmed**; thứ tự gọi/interface chưa có trong nguồn được ghi Proposed/TBD, không phải kế hoạch triển khai. ABI/API/data dictionary dùng chung tại [integration-contracts](integration-contracts.md).
    
    ## 1. Điều kiện và trạng thái
    
    Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).
    
    Approve, createInvoice, payInvoice và withdrawFunds là các giao dịch có kết quả riêng. Approve thành công không Paid; ký ví chứng minh sở hữu tài liệu cũng không Paid. Invoice status, transaction status và tình trạng có/không Receipt được hiển thị tách biệt (BPG-17/18; EPIC-04 BR02).
    
    ## 2. Merchant — Create Invoice
    
    1. Merchant kết nối MetaMask; nhập Order ID, mặt hàng, số lượng và đơn giá. Tổng mặt hàng khớp tiền invoice, tiền >0, Order ID duy nhất trong Merchant (BPG-15 AC01; EPIC-01 BR02). Quy tắc định dạng/độ chính xác đầu vào chưa chốt, không áp giới hạn On Hold.
    2. Merchant ký createInvoice theo ABI do EPIC-01 bàn giao. UI theo dõi Pending/hash khi có; từ chối/revert/RPC xử lý tại §6.
    3. Khi giao dịch thành công, đọc lại invoiceId, Merchant, tiền và Unpaid từ chain; Dashboard tạo link **hoặc** QR mở đúng Checkout (BPG-15 AC02–03). Cách lấy ID/read interface TBD Q-02/07.
    4. Cung cấp dữ liệu Digital Invoice và invoiceId/Merchant cho EPIC-04 upload/map CID (EPIC-03 output B; BPG-19). **TBD Q-08:** thứ tự upload trước/sau giao dịch và xử lý mapping dở dang; không có căn cứ bắt contract chờ IPFS. Merchant Profile do EPIC-04 quản lý, EPIC-03 tích hợp upload/truy xuất theo interface.
    
    ## 3. Customer — Connect Wallet, Approve, Payment
    
    1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
    2. Kết nối MetaMask trên mạng phù hợp; đọc balance, allowance và NFT hợp lệ; lấy giá gốc, discount, số phải trả do contract xác định cho Customer (EPIC-02 BR02/04; BPG-16). NFT có trước payment giảm 10% một lần, Round Half Up 2 chữ số; UI không quyết định tiền thực thu.
    3. Nếu allowance thiếu, Customer ký approve MyUSD cho đúng PaymentGateway; theo dõi kết quả rồi đọc lại allowance. Nếu đủ thì không cần approve. Giá trị approve cụ thể TBD; contract không thu phần allowance dư (BPG-12).
    4. Customer ký payInvoice. Gateway kiểm tra invoice Unpaid và balance/allowance đủ, thu đúng thực trả, áp dụng ưu đãi và mint theo EPIC-01/02: một NFT mỗi invoice thành công có số thực trả >100 MYUSD; bằng/dưới ngưỡng không mint (BPG-3/12–14).
    5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
    6. Chỉ sau xác minh mới chuyển payment cho Receipt module; không chờ IPFS để xác nhận payment. Việc đọc trực tiếp/API phối hợp **Proposed**, xem Q-05.
    
    ```mermaid
    sequenceDiagram
      actor C as Customer
      participant UI as Checkout - EPIC-03
      participant W as MetaMask
      participant P as Sepolia PaymentGateway
      participant T as MyUSD / NFT - EPIC-02
      participant V as Web3.py API / Listener
      participant D as Receipt / Documents - EPIC-04
      participant I as IPFS
      C->>UI: Mo link / QR invoice
      UI->>P: Doc invoice truc tiep qua RPC
      P-->>UI: Invoice / trang thai
      C->>W: Ket noi vi
      UI->>P: Doc gia theo Customer
      UI->>T: Doc balance / allowance / NFT
      P-->>UI: Gia goc / discount / so phai tra
      alt Allowance chua du
        UI->>W: Yeu cau ky approve PaymentGateway
        W->>T: Gui approve
        T-->>UI: Ket qua qua receipt / doc lai allowance
      end
      UI->>W: Yeu cau ky payInvoice
      alt Tu choi ky
        W-->>UI: Tu choi - khong xac nhan Paid
      else Gui giao dich
        W->>P: payInvoice qua RPC
        W-->>UI: Tx hash / Pending
        alt Revert
          P-->>V: Receipt that bai
          V-->>UI: Loi - khong xac nhan Paid
        else Thanh cong
          P->>T: Thu dung MyUSD / NFT theo quy tac
          P-->>V: Receipt / InvoicePaid qua RPC
          V->>V: Xac minh contract / invoiceId / thanh cong
          V->>P: Doc du lieu on-chain can bo sung
          V-->>UI: Payment da xac minh / trang thai chain
          V->>D: Payment da xac minh - giao thuc TBD
          D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
          D->>I: Upload PDF da ma hoa
          alt Upload thanh cong
            I-->>D: Receipt CID
            D-->>UI: Co Receipt / tham chieu theo quyen
          else IPFS loi
            I-->>D: Loi upload
            D-->>UI: Chua co Receipt / loi tai lieu
            Note over UI,D: Ket qua payment khong bi dao nguoc
          end
        end
      end
    ```
    
    Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).
    
    ## 4. Merchant — Withdraw
    
    Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.
    
    ```mermaid
    sequenceDiagram
      actor M as Merchant
      participant UI as Dashboard - EPIC-03
      participant W as MetaMask
      participant P as PaymentGateway - EPIC-01
      participant D as Documents - EPIC-04
      M->>UI: Nhap Order ID / items / quantity / price
      UI->>UI: Tinh tong va kiem tra khop invoice
      UI->>W: Ky createInvoice theo ABI TBD
      W->>P: Gui createInvoice qua RPC
      UI->>P: Xac minh giao dich / doc lai invoice
      P-->>UI: invoiceId / Merchant / tien / Unpaid
      UI-->>M: Link hoac QR dung Checkout
      UI->>D: Digital Invoice / invoiceId / Merchant
      Note over UI,D: Thu tu upload va mapping can chot Q-08
      Note over M,P: Customer thanh toan thanh cong theo luong tren
      M->>UI: Yeu cau rut
      UI->>P: Doc trang thai / Merchant so huu
      P-->>UI: Paid / dieu kien rut
      UI->>W: Ky withdrawFunds
      W->>P: Gui withdrawFunds qua RPC
      P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
      UI-->>M: Ket qua / hash / explorer
    ```
    
    Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).
    
    ## 5. Payment Verification, Receipt và IPFS
    
    - **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
    - **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20).
    - **TBD Q-06:** cùng một Event xử lý lại, restart hoặc upload lỗi cần thống nhất định danh và ranh giới chống trùng/khôi phục giữa hai module. Không tuyên bố exactly-once delivery hoặc chọn kho lưu khi chưa có quyết định.
    - **Confirmed — truy xuất:** UI gửi tham chiếu tài nguyên và tham gia xác minh chữ ký ví; EPIC-04 chống replay, kiểm vai trò/quan hệ, giải mã và chỉ trả tài liệu cho người có quyền. Customer lịch sử là ví thực tế thanh toán; Merchant quyền theo tài nguyên (BPG-21/22). Ma trận cụ thể và cơ chế ký/challenge TBD Q-08/09.
    
    ## 6. Transaction Status và Exception Handling
    
    | Tình huống | Hành vi có căn cứ / giới hạn |
    |---|---|
    | Chưa ký hoặc bị từ chối | Báo từ chối; hash chỉ khi có; không tự Paid (BPG-16 AC03–04, BPG-18 AC03) |
    | Sai mạng | Báo lỗi rõ, không xác nhận Paid; hướng dẫn/switch-network cụ thể TBD (BPG-16 AC04) |
    | Pending approve/create/pay/withdraw | Hiển thị giao dịch Pending tách invoice status; Pending không Paid (BPG-18 AC01) |
    | Approve thành công | Đọc lại allowance, tiếp tục pay khi đáp ứng; invoice chưa thành Paid từ approve (BPG-12/16) |
    | Thiếu MyUSD/allowance hoặc gas, revert | Không ghi nhận Paid từ giao dịch lỗi; hiển thị nguyên nhân dễ hiểu; MyUSD dùng trả invoice, ETH dùng gas (BPG-12/16/18; EPIC-01 BR04) |
    | Invoice không tồn tại/đã Paid hoặc Withdrawn | Không cho thanh toán; đọc lại trạng thái; không thanh toán lặp (BPG-16 AC02; EPIC-01 BR03) |
    | Sai ví rút hoặc chưa Paid/đã rút | Báo quyền/điều kiện không hợp lệ; contract không cho rút trái BR05 (BPG-15 AC04; BPG-4) |
    | RPC lỗi, receipt chưa đọc được | Thông báo RPC, chưa đủ căn cứ xác nhận kết quả; không suy diễn thành Paid hoặc on-chain failed (BPG-17 AC03; BPG-18 AC03) |
    | Receipt failed hoặc Event không đúng contract/invoice | Không công nhận payment đó, không kích hoạt Receipt; trạng thái invoice đọc lại chain, không dùng tx lỗi ghi đè payment hợp lệ khác (BPG-17 AC02–03) |
    | Event lặp | Không tạo hành động/Receipt trùng; cơ chế TBD Q-06 (BPG-17 AC04; BPG-20) |
    | IPFS upload/retrieve lỗi, thiếu CID/file | Báo lỗi tài liệu/có hoặc chưa có Receipt; không đảo payment, không yêu cầu thanh toán lại; phục hồi kỹ thuật TBD (BPG-20/21) |
    | Truy cập tài liệu không hợp lệ | EPIC-04 từ chối, UI báo permission denied; không trả dữ liệu/khóa riêng tư (BPG-22) |
    | Refresh | Đọc lại trạng thái on-chain và bằng chứng tx khi có; không tự gửi pay lần nữa; lookup/hash persistence TBD Q-07 (BPG-18 AC04) |
    
    Không bổ sung lifecycle tx dropped/replaced nâng cao, ngưỡng confirmations cố định hoặc Receipt status chi tiết. Chưa có error code/HTTP status được duyệt; bảng là hành vi nguồn, không phải enum wire mới.
    
    ## 7. Validation
    
    PASS về nội dung thiết kế: create/link/withdraw ↔ BPG-15 AC01–04; checkout/wallet/payment ↔ BPG-16 AC01–04; verification/idempotency ↔ BPG-17 AC01–04; trạng thái/lỗi/refresh ↔ BPG-18 AC01–04. Receipt/CID/quyền giữ owner EPIC-04 và money/NFT giữ owner EPIC-01/02, nhất quán ba file còn lại.
    
    BLOCKED về interface thực tế: Q-02–Q-09 tại [review register](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Chưa chạy demo, kiểm thử contract/API hoặc xác nhận thứ tự nội bộ contract. Không biến sơ đồ thành bằng chứng implementation hay nghiệm thu AC.
    ✓ • 338ms

## Activity

    $ Get-ChildItem -LiteralPath docs/local/dependencies -File | ForEach-Object { Write-Output "### $($_.Name)"; Get-Content -LiteralPath $_.FullName -Encoding UTF8 }; Get-Content -LiteralPath contracts/AGENTS.md,contracts/contracts/Counter.t.sol,contracts/ignition/modules/Counter.ts,contracts/scripts/send-op-tx.ts -Encoding UTF8
    ### BPG-31.md
    # [TASK] Define Tech Stack & System Architecture – Thống nhất công nghệ và kiến trúc
    
    ## Mục tiêu
    
    Thống nhất công nghệ và hợp đồng giao tiếp giữa 4 thành phần trước khi các thành viên phát triển song song. Task độc lập, phục vụ EPIC-01 đến EPIC-04.
    
    ## Công việc cần thực hiện
    
    * Chốt tech stack phù hợp đề tài: Solidity/Hardhat/OpenZeppelin; React/Vite/ethers.js; Python/FastAPI/Web3.py; IPFS/Pinata; Ethereum Sepolia (đây là stack đề xuất, cần cả nhóm thống nhất).
    * Vẽ sơ đồ kiến trúc: Merchant/Customer → Frontend/MetaMask → PaymentGateway/Token/NFT; backend Event Listener → Receipt PDF/IPFS.
    * Định nghĩa interfaces và dữ liệu chung: `invoiceId`, số tiền/decimals, ABI & contract addresses, `createInvoice()`, `payInvoice()`, `withdrawFunds()`, `InvoicePaid`, JSON hóa đơn/receipt, CID và API.
    * Đồng bộ quy tắc nghiệp vụ với 17 BR tại các Epic và 100 AC tại Story; sử dụng BR/AC hiện hành làm chuẩn, không đưa yêu cầu On Hold vào phạm vi MVP.
    * Thống nhất trách nhiệm tích hợp của từng thành viên, cách lưu tài liệu và cập nhật thay đổi.
    
    ## Acceptance / Definition of Done
    
    * **DoD01:** Có danh sách stack đã được 4 thành viên đồng ý.
    * **DoD02:** Có sơ đồ kiến trúc và luồng thanh toán tổng quan trong repository/tài liệu nhóm.
    * **DoD03:** Có bản mô tả contract interface, event, API, schema và quy tắc quan trọng đủ để các phần phát triển độc lập.
    * **DoD04:** Các thành viên đã review, thống nhất phiên bản giao diện chung và biết đầu mối hỗ trợ.
    
    **Phân biệt:** Đây là tài liệu thiết kế đầu dự án, không thay thế US-21 (báo cáo kiến trúc cuối kỳ).
    
    ## Quy ước tích hợp MVP
    
    * **Smart Contract (BPG-1):** Sepolia; Invoice ID duy nhất, Order ID duy nhất theo Merchant, số tiền > 0, Merchant cố định; Unpaid → Paid → Withdrawn. Không sửa/xóa/hủy hoặc thanh toán trùng. Chỉ Merchant sở hữu được rút toàn bộ tiền thực thu một lần, phí dịch vụ 0%, gas bằng ETH do người gửi trả.
    * **Token/NFT (BPG-6):** MyUSD ERC-20 thử nghiệm; balance và allowance phải đủ, transferFrom đúng số tiền phải trả, không thu allowance dư. Giảm 10% nếu đã sở hữu NFT trước thanh toán, không cộng dồn; Round Half Up đến 2 chữ số thập phân. Mint một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD.
    * **Frontend/Web3.py (BPG-7):** MetaMask ký giao dịch; không thu private key/seed phrase. Dashboard tạo hóa đơn có tổng mặt hàng khớp số tiền, link/QR dẫn đến Checkout. Blockchain là nguồn chính; Web3.py xác minh giao dịch thành công trước khi ứng dụng cập nhật Paid; phân biệt trạng thái giao dịch và hóa đơn.
    * **IPFS/RBAC (BPG-8):** Invoice JSON, Merchant Profile, Receipt PDF liên kết đúng CID. Backend tự động tạo một biên lai chính thức sau thanh toán thành công, có giá gốc, chiết khấu, số thực trả, transaction hash; mã hóa trước upload. Lỗi IPFS không đảo ngược thanh toán. Checkout được đọc dữ liệu công khai cần thiết; tài liệu riêng tư yêu cầu xác minh chữ ký ví và quyền theo tài nguyên.
    * **Giao tiếp giữa các module cần thống nhất:** ABI, contract addresses, hàm createInvoice/payInvoice/withdrawFunds, dữ liệu đọc hóa đơn và số phải trả, event InvoicePaid, schema Invoice/Receipt/Profile, CID mapping, API xác thực và truy xuất tài liệu. Thiết kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
    * **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
    * **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.
    
    Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
    ### EPIC-01.md
    # EPIC-01 | Smart Contract & Payment Core
    
    ## Mục tiêu
    
    Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.
    
    ## Mô tả
    
    Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.
    
    ## Phạm vi (4 User Stories)
    
    * US-01: Create Invoice – Tạo hóa đơn.
    * US-02: Pay Invoice – Thanh toán hóa đơn.
    * US-03: Withdraw Funds – Rút tiền.
    * US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.
    
    ## Hoàn thành khi
    
    Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
    * **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
    * **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
    * **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
    * **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
    * **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
    * **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
    * **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
    * **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
    * **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
    * **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
    * BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
    * BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
    * BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
    * Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.
    
    ### EPIC-02.md
    # EPIC-02 | ERC-20 Token & Loyalty NFT
    
    ## Mục tiêu
    
    Tạo token thanh toán MyUSD và NFT khách hàng thân thiết, tích hợp thanh toán và chiết khấu ngay trong Smart Contract.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-05: Create MyUSD ERC-20 Token
    * US-06: ERC-20 Approve & TransferFrom Payment
    * US-07: Mint Loyalty NFT
    * US-08: Apply Loyalty NFT Discount
    
    ## Hoàn thành khi
    
    Deploy token và NFT contract trên Sepolia; demo approve/transferFrom, mint một NFT cho mỗi hóa đơn có số tiền thực trả trên 100 MYUSD và chiết khấu cố định 10% cho ví đã sở hữu NFT hợp lệ; có giao dịch minh chứng.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 4 (10 điểm); kết nối với nghiệp vụ thanh toán ở Tiêu chí 1.
    
    ## Business Rules
    
    * **BR01:** Sử dụng MyUSD ERC-20 thử nghiệm, không đại diện cho tiền thật.
    * **BR02:** Customer sở hữu Loyalty NFT hợp lệ trước khi thanh toán được giảm 10%. Không cộng dồn chiết khấu khi sở hữu nhiều NFT.
    * **BR03:** Tự động Mint một NFT cho mỗi hóa đơn thanh toán thành công có số tiền thực trả lớn hơn 100 MYUSD.
    * **BR04:** Smart Contract quyết định số tiền thực trả. Áp dụng Round Half Up đến hai chữ số thập phân.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-05 / BPG-11 – Create MyUSD:** Source code MyUSD ERC-20, ABI, Contract Address trên Sepolia; thông số token (tên, ký hiệu, decimals, nguồn cung đã thống nhất); ví thử nghiệm được cấp token; minh chứng balanceOf/transfer/approve/transferFrom. MyUSD là token thử nghiệm, không bảo đảm bằng tiền thật.
    * **US-06 / BPG-12 – Approve & TransferFrom:** Interface ERC-20 cho PaymentGateway; balance, allowance, số tiền cần thanh toán, kết quả chuyển token và số dư/allowance trước–sau. Minh chứng chỉ thu đúng số tiền phải trả; thiếu balance/allowance hoặc thanh toán lặp không được ghi nhận Paid.
    * **US-07 / BPG-13 – Mint Loyalty NFT:** Source code Loyalty NFT ERC-721, ABI, Contract Address trên Sepolia; dữ liệu tokenId và owner address truy vấn được. Minh chứng mint đúng một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD; không mint tại ngưỡng bằng/dưới 100 hoặc giao dịch thất bại.
    * **US-08 / BPG-14 – NFT Discount:** Interface kiểm tra NFT hợp lệ và logic tính giá gốc, chiết khấu, số tiền phải trả; giảm cố định 10% một lần cho ví đã có NFT trước thanh toán, Round Half Up đến hai chữ số thập phân, không cộng dồn. Minh chứng có/không có NFT và Checkout khớp kết quả Smart Contract.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-01 (BPG-1):** MyUSD và Loyalty NFT ABI/Contract Address; interface balanceOf, allowance, transferFrom, kiểm tra quyền sở hữu NFT và mint; quy ước decimals, tính chiết khấu, số tiền thực trả và điều kiện thưởng. Logic tích hợp trong PaymentGateway do EPIC-01/02 phối hợp, không tính giảm giá hai lần.
    * **Cho EPIC-03 (BPG-7):** Token/NFT ABI và địa chỉ contract; interface đọc balance, allowance, sở hữu NFT; quy ước approve cho PaymentGateway, cách hiển thị số tiền phải trả do Smart Contract xác định và thông tin NFT nhận được.
    * **Cho EPIC-04 (BPG-8), qua dữ liệu thanh toán đã xác minh của EPIC-01/03:** Giá trị chiết khấu và số tiền thực trả dùng trên Receipt; không lấy số tiền từ dữ liệu hiển thị chưa xác nhận.
    * **Cho EPIC-05/06:** Địa chỉ contract, ví/token thử nghiệm, kết quả test ERC-20, NFT và discount, Transaction Hash minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước interface ERC-20/NFT, thông số token và quy ước tính tiền theo BPG-31; cung cấp ABI, địa chỉ Sepolia và dữ liệu ví thử nghiệm sau deploy. Không gửi Private Key/Seed Phrase. Tên hàm mint và interface chi tiết thống nhất với EPIC-01; không bổ sung chức năng Faucet, Burn hoặc ưu đãi ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-11: Faucet, burn token, quản lý nguồn cung nâng cao.
    * BPG-13: Soulbound NFT (cấm chuyển nhượng), khôi phục NFT khi mất ví, NFT marketplace.
    * BPG-14: Nhiều chương trình ưu đãi hoặc tỷ lệ chiết khấu tùy chỉnh.
    
    ### EPIC-04.md
    # EPIC-04 | IPFS Storage & Access Control
    
    ## Mục tiêu
    
    Lưu và truy xuất hóa đơn/biên lai/tài liệu người bán bằng IPFS, đồng thời áp dụng RBAC bảo vệ quyền xem tài nguyên.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-13: Upload Digital Invoice & Merchant Profile
    * US-14: Generate & Upload Payment Receipt PDF
    * US-15: Retrieve Invoice & Receipt From IPFS
    * US-16: Role-Based Access & Sensitive Data Protection
    
    ## Hoàn thành khi
    
    IPFS chứa đủ ba loại dữ liệu: Invoice JSON, Receipt PDF, Merchant Profile; demo upload và retrieve; có kiểm soát quyền theo vai trò và mã hóa dữ liệu nhạy cảm trước khi đưa lên IPFS.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 3 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Digital Invoice, Payment Receipt và Merchant Profile phải liên kết đúng tài nguyên thông qua CID.
    * **BR02:** Mỗi hóa đơn thanh toán thành công có một biên lai chính thức. Lỗi IPFS không làm thay đổi kết quả thanh toán Blockchain.
    * **BR03:** Dữ liệu nhạy cảm phải được mã hóa trước khi lưu lên IPFS. Không công khai khóa giải mã.
    * **BR04:** Quyền truy cập tài nguyên riêng tư được xác định dựa trên quyền sở hữu ví, vai trò và quan hệ với tài nguyên.
    
    ## Output / Deliverables
    
    ### A. Sản phẩm bàn giao theo User Story
    
    * **US-13 / BPG-19 – Upload Digital Invoice & Merchant Profile:** Digital Invoice JSON chứa mặt hàng, số lượng, đơn giá; Merchant Profile chứa thông tin nhận diện và chính sách hoàn tiền. Chức năng upload IPFS, CID hợp lệ và mapping CID đúng invoiceId/Merchant; truy xuất đúng nội dung, không lưu dữ liệu cá nhân nhạy cảm dưới dạng plaintext.
    * **US-14 / BPG-20 – Generate & Upload Receipt:** Module tự động tạo Payment Receipt PDF từ giao dịch đã xác minh thành công, chứa tối thiểu invoiceId, giá gốc, chiết khấu, số thực trả và Transaction Hash. PDF được mã hóa trước upload, có Receipt CID và mapping đúng hóa đơn. Mỗi hóa đơn thanh toán thành công có một biên lai chính thức; Event lặp không tạo bản sao; lỗi IPFS không đảo ngược thanh toán.
    * **US-15 / BPG-21 – Retrieve Documents:** Chức năng/API đọc đúng CID, truy xuất Invoice JSON, Receipt PDF, Merchant Profile; giải mã khi có quyền, hỗ trợ xem/tải PDF và lịch sử hóa đơn của Customer thực tế đã thanh toán; thông báo lỗi thiếu CID/file hoặc tải thất bại.
    * **US-16 / BPG-22 – RBAC & Sensitive Data Protection:** Ma trận quyền Merchant/Customer theo từng tài nguyên; cơ chế xác minh chữ ký sở hữu ví, kiểm tra quan hệ với hóa đơn, mã hóa/giải mã và từ chối truy cập trái phép. Có minh chứng truy cập được phép/bị từ chối và không thể đọc plaintext nhạy cảm chỉ bằng CID; không công khai khóa giải mã.
    
    ### B. Output cung cấp cho Epic khác
    
    * **Cho EPIC-03 (BPG-7):** Document API/Interface cho upload Invoice/Profile, truy xuất thông tin được phép công khai trước thanh toán, xem lịch sử và tải biên lai theo quyền; CID hoặc tham chiếu tài nguyên, kết quả truy xuất, trạng thái có/không có biên lai và thông báo lỗi. Quy ước request/response, xác thực chữ ký ví, permission denied và dữ liệu tài liệu đã giải mã chỉ cung cấp cho người có quyền.
    * **Phối hợp EPIC-01/03:** Quy ước mapping invoiceId/Merchant với Invoice CID, Receipt CID và Profile CID. Nhận dữ liệu on-chain đã xác minh để tạo Receipt, đối chiếu Merchant sở hữu và Customer đã thanh toán. Không yêu cầu PaymentGateway chờ upload IPFS mới được Paid hoặc Withdrawn.
    * **Cho EPIC-05/06:** Ba loại tài liệu mẫu, CID và minh chứng upload/retrieve, PDF mở được có Transaction Hash, kết quả kiểm thử mã hóa/RBAC, xử lý Event lặp và lỗi IPFS; không đưa secret hoặc khóa giải mã vào minh chứng.
    
    ### C. Bàn giao sớm và xác nhận
    
    Bàn giao trước schema Invoice/Profile/Receipt, quy ước CID mapping, ma trận quyền và Document API contract để EPIC-03 tích hợp với mock data. Sau khi triển khai, cung cấp API hoạt động và CID mẫu trên IPFS cùng hướng dẫn kiểm thử theo quyền. Vị trí lưu mapping, tên endpoint và kỹ thuật triển khai cụ thể thống nhất theo BPG-31; không bổ sung nghiệp vụ ngoài BR/AC.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-19: Ràng buộc độ dài từng trường dữ liệu và quản lý phiên bản hồ sơ nâng cao.
    * BPG-20: Retry tự động đúng 3 lần, trạng thái Receipt chi tiết.
    * BPG-21: Search/filter/pagination lịch sử.
    * BPG-22: Thời hạn nonce 5 phút/session 60 phút cố định, quản lý và xoay vòng khóa nâng cao. Xác thực quyền sở hữu ví, chống phát lại chữ ký, bảo vệ khóa và RBAC cơ bản vẫn thuộc MVP.
    
    ### EPIC-05.md
    # EPIC-05 | Integration, Security & Testing
    
    ## Mục tiêu
    
    Kiểm thử điều kiện nghiệp vụ, bảo mật và tích hợp E2E để đảm bảo demo thanh toán chính xác, ổn định.
    
    ## Mô tả
    
    Epic kiểm thử tích hợp và nghiệp vụ theo Business Rules của EPIC-01 đến EPIC-04; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-17: Payment & Withdrawal Negative Tests
    * US-18: End-to-End Payment Flow
    * US-19: Token, NFT, IPFS & RBAC Integration Tests
    * US-20: Testnet Demo Data & Evidence
    
    ## Hoàn thành khi
    
    Test đủ luồng tích cực/tiêu cực và các chức năng rubric; lưu bằng chứng chạy thật trên testnet; mục tiêu 0 lỗi giao dịch trong demo (rubric cho phép tối đa 1).
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Đảm bảo chất lượng cho Tiêu chí 1–4.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-5/BPG-23–26: Số lượng test case cố định và số lần diễn tập bắt buộc; CI/CD nâng cao. Vẫn kiểm thử đầy đủ BR/AC hiện hành và lưu minh chứng.
    
    ### EPIC-06.md
    # EPIC-06 | Documentation, Presentation & Demo
    
    ## Mục tiêu
    
    Hoàn thiện báo cáo, slide và minh chứng demo đúng quy định Rubik.xlsx, có liên hệ giá trị thanh toán xuyên biên giới.
    
    ## Mô tả
    
    Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.
    
    ## Phạm vi (4 User Stories)
    
    * US-21: Technical Report & Architecture
    * US-22: Word Report Format & References
    * US-23: Presentation Slides
    * US-24: Final Demo & Rubric Checklist
    
    ## Hoàn thành khi
    
    Báo cáo và slide không lỗi chính tả; hình/bảng có caption; có bảng chữ viết tắt, tài liệu tham khảo; font Word >14 và slide >18; màu tương phản; nếu dùng video phải có caption; đối chiếu tất cả 5 nhóm tiêu chí.
    
    Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 5 (10 điểm).
    
    ## Business Rules
    
    * **BR01:** Word và Slide phải đáp ứng đầy đủ yêu cầu định dạng trong Rubik.xlsx.
    * **BR02:** Báo cáo, kiểm thử và Demo phải có minh chứng thực tế. Video nếu sử dụng phải có Caption.
    
    ## On Hold – Yêu cầu tạm hoãn
    
    Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.
    
    * BPG-27: Bắt buộc đủ 5 sơ đồ kỹ thuật.
    * BPG-28: Giãn dòng, font family cụ thể, chuẩn IEEE bắt buộc.
    * BPG-29: Bắt buộc 15 slide.
    * BPG-30: Bộ tài liệu bàn giao mở rộng. Vẫn tuân thủ đầy đủ Rubik và yêu cầu chính thức của giảng viên.
    
    # Hardhat + ethers project
    
    ## Project layout
    
    ```
    contracts/        Solidity source files (*.sol) and unit tests (*.t.sol)
    test/             TypeScript integration tests and Solidity unit tests (*.sol)
    ignition/         Hardhat Ignition deployment modules
    scripts/          Standalone scripts run with `hardhat run`
    hardhat.config.ts
    ```
    
    ## Working in this project
    
    When writing or modifying tests, configuring `hardhat.config.ts`, or interacting with the network from TypeScript, invoke the **`hardhat`** skill. It covers Solidity and TypeScript testing, how to choose between them, `forge-std` cheatcodes, the `network.create()` API, `networkHelpers`, and the compile-then-typecheck workflow. The skill itself points to the matching `hardhat-toolbox-*` skill for toolbox-specific guidance (signers, contract interaction, assertions).
    
    ## Docs
    
    - Hardhat 3 — https://hardhat.org/llms.txt
    - ethers.js — https://docs.ethers.org/v6/
    // SPDX-License-Identifier: UNLICENSED
    pragma solidity ^0.8.34;
    
    import {Counter} from "./Counter.sol";
    import {Test} from "forge-std/Test.sol";
    
    // Solidity tests are compatible with foundry, so they
    // use the same syntax and offer the same functionality.
    
    contract CounterTest is Test {
      Counter counter;
    
      function setUp() public {
        counter = new Counter();
      }
    
      function test_InitialValue() public view {
        require(counter.x() == 0, "Initial value should be 0");
      }
    
      function testFuzz_Inc(uint8 x) public {
        for (uint8 i = 0; i < x; i++) {
          counter.inc();
        }
        require(counter.x() == x, "Value after calling inc x times should be x");
      }
    
      function test_IncByZero() public {
        vm.expectRevert();
        counter.incBy(0);
      }
    }
    import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
    
    export default buildModule("CounterModule", (m) => {
      const counter = m.contract("Counter");
    
      m.call(counter, "incBy", [5n]);
    
      return { counter };
    });
    import { network } from "hardhat";
    
    const { ethers } = await network.create({
      network: "hardhatOp",
      chainType: "op",
    });
    
    console.log("Sending transaction using the OP chain type");
    
    const [sender] = await ethers.getSigners();
    
    console.log("Sending 1 wei from", sender.address, "to itself");
    
    console.log("Sending L2 transaction");
    const tx = await sender.sendTransaction({
      to: sender.address,
      value: 1n,
    });
    
    await tx.wait();
    
    console.log("Transaction sent successfully");
    ✓ • 463ms

## Activity

    $ Get-Content -LiteralPath docs/local/requirements/US09-BPG-15.md,docs/local/requirements/US10-BPG-16.md,docs/local/requirements/US11-BPG-17.md,docs/local/requirements/US12-BPG-18.md -Encoding UTF8; rg -n 'PaymentGateway|InvoicePaid|createInvoice|payInvoice|withdrawFunds|MetaMask|ethers|web3|pytest' frontend backend contracts -g '!package-lock.json'; Get-ChildItem -LiteralPath frontend,backend,contracts -Force | Select-Object DirectoryName,Name,Mode
    # [US-09] Merchant Dashboard & Payment Link/QR – Trang người bán
    
    ## 1. User Story
    
    Là Merchant, tôi muốn quản lý hóa đơn, tạo QR hoặc đường dẫn thanh toán để gửi cho Customer.
    
    ## 2. Mô tả chức năng
    
    Xây dựng Merchant Dashboard hiển thị hóa đơn và trạng thái; Merchant nhập mã đơn hàng và danh sách mặt hàng để tính tổng tiền, tạo hóa đơn bằng createInvoice() và chia sẻ link/QR dẫn đến đúng invoiceId. Chức năng rút tiền chỉ dành cho Merchant sở hữu hóa đơn đã Paid và chưa rút.
    
    ## 3. Flow
    
    1. Merchant kết nối ví và mở Dashboard.
    2. Nhập mã đơn hàng, mặt hàng, số lượng và đơn giá; kiểm tra tổng giá trị mặt hàng khớp số tiền hóa đơn rồi ký giao dịch tạo hóa đơn.
    3. Sau giao dịch thành công, Dashboard hiển thị invoiceId, trạng thái Unpaid, link hoặc mã QR tương ứng.
    4. Merchant xem hóa đơn của mình và rút tiền nếu đủ điều kiện theo BR của EPIC-01.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Merchant tạo được hóa đơn qua Dashboard và gửi giao dịch on-chain; tổng giá trị các mặt hàng (số lượng × đơn giá) phải khớp số tiền hóa đơn.
    * **AC02:** Link/QR chứa đúng tham chiếu hóa đơn và mở được Checkout tương ứng.
    * **AC03:** Dashboard đọc, hiển thị chính xác trạng thái và số tiền từ contract.
    * **AC04:** Chỉ ví Merchant hợp lệ được thực hiện rút tiền qua UI; sai quyền được xử lý rõ ràng.
    
    # [US-10] Checkout Page & MetaMask – Trang thanh toán
    
    ## 1. User Story
    
    Là Customer, tôi muốn mở trang Checkout, xem hóa đơn và ký thanh toán qua MetaMask để trả tiền cho Merchant.
    
    ## 2. Mô tả chức năng
    
    Trang Checkout hiển thị mã đơn, Merchant, số tiền, giảm giá nếu có và trạng thái hóa đơn. Kết nối MetaMask để thực hiện approve (ERC-20) và payInvoice.
    
    ## 3. Flow
    
    1. Customer mở link/QR hóa đơn.
    2. Trang tải thông tin hóa đơn từ contract và kiểm tra trạng thái; chỉ hóa đơn tồn tại, Unpaid được thanh toán.
    3. Customer kết nối MetaMask, xem số tiền phải trả sau chiết khấu theo Smart Contract và cấp quyền MyUSD nếu allowance chưa đủ.
    4. Customer nhấn Pay Now và ký giao dịch.
    5. Trang theo dõi kết quả; chỉ xác nhận Paid khi giao dịch thành công.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Checkout đọc được dữ liệu hóa đơn trực tiếp từ blockchain.
    * **AC02:** Chỉ cho phép thanh toán hóa đơn tồn tại và có trạng thái Unpaid; hiển thị đúng số tiền phải trả sau chiết khấu theo Smart Contract.
    * **AC03:** MetaMask xác nhận giao dịch, frontend không thu thập private key hoặc seed phrase.
    * **AC04:** Nếu từ chối ký, sai mạng hoặc không đủ số dư, trang báo lỗi rõ ràng mà không đánh dấu Paid.
    
    # [US-11] Web3.py Payment API & Event Listener – API và sự kiện
    
    ## 1. User Story
    
    Là Developer, tôi muốn Web3.py kết nối PaymentGateway và theo dõi InvoicePaid để đồng bộ kết quả on-chain với ứng dụng.
    
    ## 2. Mô tả chức năng
    
    Xây dựng API đọc thông tin hóa đơn/trạng thái và Event Listener đọc transaction receipt hoặc logs của Smart Contract. Backend chỉ đánh dấu thanh toán sau khi xác nhận giao dịch thành công.
    
    ## 3. Flow
    
    1. Frontend yêu cầu dữ liệu hóa đơn từ Payment API.
    2. Web3.py đọc contract qua Ethereum RPC.
    3. Sau khi Customer gửi giao dịch, listener lấy receipt/log InvoicePaid.
    4. Backend kiểm tra đúng contract, invoiceId và giao dịch thành công.
    5. API trả trạng thái để Dashboard/Checkout cập nhật.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** API đọc được thông tin hóa đơn và trạng thái từ blockchain.
    * **AC02:** Listener nhận, phân tích đúng Event InvoicePaid của contract đã triển khai.
    * **AC03:** Không ghi nhận Paid đối với giao dịch pending, failed hoặc không thuộc contract.
    * **AC04:** Xử lý lại một Event không tạo biên lai/hành động trùng (idempotency).
    
    # [US-12] Transaction Status & Error Handling – Trạng thái giao dịch
    
    ## 1. User Story
    
    Là người dùng, tôi muốn thấy trạng thái và lỗi giao dịch rõ ràng để biết hóa đơn đã thanh toán thành công hay chưa.
    
    ## 2. Mô tả chức năng
    
    Frontend hiển thị riêng trạng thái hóa đơn (Unpaid, Paid, Withdrawn) và trạng thái giao dịch (Pending, thành công, thất bại/từ chối). Dữ liệu đồng bộ từ contract/Web3.py, hiển thị Transaction Hash khi có và cho phép tra cứu lại.
    
    ## 3. Flow
    
    1. Người dùng gửi yêu cầu tạo/thanh toán/rút tiền.
    2. Giao diện hiển thị Pending khi chờ xác nhận.
    3. Listener hoặc truy vấn receipt xác minh kết quả giao dịch và đọc trạng thái hóa đơn từ Blockchain; Pending không đồng nghĩa Paid.
    4. Người dùng xem thông báo thành công/thất bại và liên kết explorer.
    
    ## 4. Acceptance Criteria
    
    * **AC01:** Trạng thái hiển thị không đánh đồng Pending với Paid.
    * **AC02:** Giao dịch thành công có Transaction Hash và trạng thái khớp blockchain.
    * **AC03:** Các lỗi revert, từ chối ví, sai mạng và RPC được thông báo dễ hiểu.
    * **AC04:** Refresh trang vẫn lấy lại trạng thái on-chain đúng, không thanh toán lặp.
    
    backend\requirements.txt:2:web3
    backend\requirements.txt:7:pytest
    contracts\AGENTS.md:1:# Hardhat + ethers project
    contracts\AGENTS.md:20:- ethers.js — https://docs.ethers.org/v6/
    contracts\test\Counter.ts:4:const { ethers } = await network.create();
    contracts\test\Counter.ts:8:    const counter = await ethers.deployContract("Counter");
    contracts\test\Counter.ts:14:    const counter = await ethers.deployContract("Counter");
    contracts\test\Counter.ts:15:    const deploymentBlockNumber = await ethers.provider.getBlockNumber();
    contracts\hardhat.config.ts:1:import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
    contracts\package.json:6:    "@nomicfoundation/hardhat-ethers": "^4.2.2",
    contracts\package.json:8:    "@nomicfoundation/hardhat-toolbox-mocha-ethers": "^4.0.0",
    contracts\package.json:14:    "ethers": "^6.17.0",
    contracts\README.md:1:# Sample Hardhat 3 Project (`mocha` and `ethers`)
    contracts\README.md:3:This project showcases a Hardhat 3 project using `mocha` for tests and the `ethers` library for Ethereum interactions.
    contracts\README.md:13:- TypeScript integration tests using `mocha` and ethers.js
    contracts\scripts\send-op-tx.ts:3:const { ethers } = await network.create({
    contracts\scripts\send-op-tx.ts:10:const [sender] = await ethers.getSigners();
    
    DirectoryName                                                            Name              Mode
    -------------                                                            ----              ----
                                                                             node_modules      d-----
                                                                             public            d-----
                                                                             src               d-----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  .env.example      -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  .gitignore        -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  eslint.config.js  -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  index.html        -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  package-lock.json -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  package.json      -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  README.md         -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\frontend  vite.config.js    -a----
                                                                             .venv             d-----
                                                                             app               d-----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\backend   .env.example      -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\backend   requirements.txt  -a----
                                                                             .agents           d-----
                                                                             .claude           d-----
                                                                             contracts         d-----
                                                                             ignition          d-----
                                                                             node_modules      d-----
                                                                             scripts           d-----
                                                                             test              d-----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts .env.example      -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts .gitignore        -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts AGENTS.md         -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts CLAUDE.md         -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts hardhat.config.ts -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts package-lock.json -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts package.json      -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts README.md         -a----
    D:\Phuc\Dai hoc\Nam bon\BLOCKCHAIN\-BLOCKCHAIN-PAYMENT-GATEWAY\contracts tsconfig.json     -a----
    
    
    ✓ • 420ms

## Assistant

**Repository hiện mới ở mức scaffold; chưa có chức năng nghiệp vụ EPIC-03. Task đầu tiên nên là G0 — hoàn thiện interface bàn giao theo BPG-31, trước khi coding BPG-17.** Tôi chưa chỉnh sửa file hoặc chạy giao dịch/testnet.

**1. Phạm vi và quy tắc đã xác nhận**

EPIC-03 bao gồm BPG-15–18: Merchant Dashboard, Checkout/MetaMask, Payment API/listener và trạng thái/lỗi. Các điểm bắt buộc:

- Tổng mặt hàng khớp tiền invoice; link hoặc QR mở đúng Checkout.
- Chỉ invoice tồn tại, Unpaid được thanh toán; approve đúng PaymentGateway; số phải trả do contract quyết định.
- MetaMask ký; không thu private key/seed phrase.
- Chỉ công nhận Paid sau xác minh giao dịch thành công, đúng contract/invoiceId; xử lý Event lặp không tạo hành động/Receipt trùng.
- Tách trạng thái invoice khỏi giao dịch; refresh không tự gửi lại payment.
- EPIC-03 cung cấp payment đã xác minh; EPIC-04 tạo/bảo vệ/truy xuất Receipt. Lỗi IPFS không đảo payment hoặc chặn withdraw.

Căn cứ: [EPIC-03](docs/local/requirements/EPIC-03.md), bốn Story và [Business Rules](docs/local/business-rules.md). Không đưa nội dung On Hold vào triển khai.

**2. Hiện trạng so với kế hoạch**

| Thành phần | Source/config hiện tại | Đối chiếu kế hoạch |
|---|---|---|
| Frontend | [App.jsx](frontend/src/App.jsx) còn màn hình mẫu/counter; package chưa khai báo thư viện Web3 frontend | Chưa có Dashboard, Checkout, wallet hoặc trạng thái — G2–G5 chưa triển khai |
| Backend | [main.py](backend/app/main.py) chỉ có `/health`; requirements có Web3.py/pytest | Chưa có Payment API, verifier, listener hoặc test backend — G1 chưa triển khai |
| Contracts | Counter, test và deployment module mẫu; có cấu hình Sepolia | Chưa thấy PaymentGateway/MyUSD/Loyalty NFT hoặc artifacts bàn giao trong repository |
| Cấu hình | Frontend có chain ID `11155111`, API URL local; địa chỉ contract và RPC trong template để trống | Có template môi trường, chưa chứng minh kết nối hoặc deployment hoạt động |
| Tài liệu | Kiến trúc, contracts và kế hoạch vẫn Draft; Q-01–Q-10 chưa được giải quyết bằng bằng chứng mới | G0 có tài liệu nền, chưa đủ căn cứ hoàn tất |

Cấu trúc hiện tại phù hợp để bắt đầu phân chia công việc, nhưng chưa có AC nghiệp vụ nào đủ bằng chứng nghiệm thu. Nhận định này dựa trên đọc source, chưa kiểm chứng runtime.

**3. Dependencies và blockers**

Theo [Integration Contracts](docs/local/architecture/integration-contracts.md):

| Nhóm vấn đề | Cần bàn giao/xác nhận | Phần bị ảnh hưởng |
|---|---|---|
| Q-01 | Stack/version và owner được nhóm đồng thuận | Triển khai theo stack |
| Q-02/07 | ABI, signatures, Event fields, addresses; cách đọc invoice/lấy ID/khôi phục hash; RPC/explorer | API, create/pay/withdraw, refresh |
| Q-03 | Decimals/units, biểu diễn tiền và nguồn dữ liệu tại thời điểm payment | Tổng tiền, approve, giá, Receipt |
| Q-04/05 | API/schema/lỗi; phân vai đọc trực tiếp Checkout và Payment API | Backend và tích hợp frontend |
| Q-06 | Định danh chống trùng, lưu trạng thái, ack/khôi phục giữa listener–Receipt | BPG-17 AC04 |
| Q-08/09 | Document API, quyền, chữ ký/chống replay, CID mapping và lịch sử tài liệu | Tích hợp EPIC-04 |
| Q-10 | Story liên Epic, BPG-32 và rubric gốc còn thiếu | Đối chiếu toàn dự án |

Không cần chờ toàn bộ EPIC-04 để bắt đầu phần đọc invoice của BPG-17. Tuy nhiên, phải chốt interface cần cho phần đó; không tự dùng ABI hoặc schema giả như quyết định thật.

**4. Task đầu tiên đề xuất**

**G0.1–G0.2: chuẩn hóa gói interface tối thiểu phục vụ BPG-17 AC01**, thuộc công việc bàn giao sớm đã nêu trong EPIC-03 và BPG-31.

Deliverables:

- Interface đọc invoice/status: đầu vào, đầu ra, kiểu ID/trạng thái/tiền và nguồn on-chain.
- Payment API request/response/lỗi ở trạng thái Proposed để nhóm review.
- Danh sách artifacts cần nhận, owner và TBD còn chặn triển khai.
- Phạm vi G1.1 cùng test TC17-01 được làm rõ.

Các file dự kiến, **chưa sửa**:

| File | Thay đổi đề xuất |
|---|---|
| [integration-contracts.md](docs/local/architecture/integration-contracts.md) | Bổ sung chi tiết interface để review; chỉ chuyển Confirmed khi có xác nhận |
| [implementation-plan.md](docs/local/implementation-plan.md) | Cập nhật readiness và điều kiện bắt đầu G1.1 |
| `backend/app/services/invoice_reader.py` — mới, Proposed | Sau khi interface được duyệt: đọc invoice/status bằng Web3.py |
| `backend/app/api/invoices.py` — mới, Proposed | Sau khi API được duyệt: lớp giao tiếp đọc invoice |
| [backend/app/main.py](backend/app/main.py) | Đăng ký API được duyệt |
| `backend/tests/test_invoice_reader.py`, `backend/tests/test_invoice_api.py` — mới, Proposed | Kiểm thử reader và API |

Đường dẫn module mới là đề xuất tổ chức code, chưa phải quyết định kiến trúc đã chốt. Task này không sửa `contracts/`, frontend hoặc module tài liệu EPIC-04.

**5. Tiêu chí kiểm chứng cho task coding đầu tiên**

Sau khi G0 được xác nhận, triển khai **G1.1 — đọc invoice/status** với các kiểm tra:

- **TC17-01 / BPG-17 AC01:** invoice biết trước trả dữ liệu/trạng thái khớp contract trên Sepolia.
- Invoice không tồn tại: phản hồi theo interface đã duyệt, không tạo dữ liệu thay thế.
- RPC lỗi: phản hồi lỗi rõ, không suy diễn Paid hoặc giao dịch thất bại.
- Dữ liệu mock chỉ chứng minh logic xử lý; nghiệm thu AC01 cần kết quả đọc blockchain thật.
- Không chứa secret trong response/log; `/health` vẫn hoạt động.
- Chưa tuyên bố hoàn thành listener, chống trùng hoặc toàn bộ BPG-17.

Tôi dừng ở đề xuất này theo yêu cầu của bạn; chưa coding và chưa thay đổi tài liệu.
