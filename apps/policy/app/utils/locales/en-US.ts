import type { LocaleContent } from '../policy-center'

export const content: LocaleContent = {
  documents: [
    // ============================================================
    // 1. Privacy Policy (/privacy)
    // ============================================================
    {
      category: 'privacy-data',
      highlights: ['Transparent Disclosure', 'Data Minimization', 'Cross-Border Transfer', 'Retention Periods', 'Complaints Channel', 'PIPL Compliance', 'Cookie Management', 'Protection of Minors'],
      path: '/privacy',
      sections: [
        {
          paragraphs: [
            'GoodJob.Guide (hereinafter referred to as "the Platform" or "we") fully recognizes the importance of your personal information and will adopt appropriate security measures to protect your personal information in accordance with the Personal Information Protection Law of the People\'s Republic of China (hereinafter referred to as "PIPL"), the Cybersecurity Law of the People\'s Republic of China, the Data Security Law of the People\'s Republic of China, and other applicable laws and regulations.',
            'This Privacy Policy applies to all personal information that you provide to us or that we automatically collect through the GoodJob.Guide website, mobile pages, and related services (collectively referred to as "the Services"). Please read and fully understand the entire content of this Policy before using the Services. By using the Services, you acknowledge that you have read and agree to be bound by this Policy. If you do not agree with any provision of this Policy, please immediately discontinue your use of the Services.',
            'This Policy will help you understand: what personal information we collect, why we collect it, how we use it, how we store and protect it, when we share it, and the rights you are entitled to.',
          ],
          title: 'Introduction and Scope',
        },
        {
          bullets: [
            'Account Registration Information: When you register a GoodJob.Guide account, we collect your email address as a unique login identifier. If you choose to log in through a third-party OAuth service (Google, GitHub), we will obtain the user identifier and public profile information (such as nickname, avatar URL) authorized by the service provider, but we will not obtain your password for that third-party service.',
            'Authentication Information: To safeguard account security, we store encrypted password hash values (using a dual-protection scheme of SHA-256 preprocessing and bcrypt encryption). If you enable Two-Factor Authentication (2FA), we will also process your verification code delivery records and verification status.',
            'User Profile Information: Publicly displayed information that you may voluntarily provide, such as nickname, bio, and avatar image. This information will be displayed on your personal homepage and in community posts.',
            'Community Content Data: Posts, comments, replies, and attachments (images, etc.) that you publish on the Platform, including records of your participation in circles, post bookmarks, likes, and other interactive behavior data.',
            'Anonymous Posting Data: When you use the anonymous posting feature, the system generates an independent Anonymous Identity for you in each board. This identity is processed through irreversible encryption to ensure that your anonymous posts within the same board can be linked, while anonymous identities across different boards remain independent, and other users cannot infer your real identity from them.',
            'Device and Log Information: To ensure service security and investigate abnormal behavior, we automatically collect your IP address, browser type and version, operating system information, access timestamps, request URLs, HTTP status codes, and unique request identifiers (Request ID, Trace ID).',
            'Preferences and Configuration Data: Personalized configuration information such as your language preferences, notification settings, subscribed boards or industry categories, regional preferences, and privacy protection mode status.',
          ],
          paragraphs: [
            'We strictly adhere to the principle of "minimum necessity" and only collect personal information that is essential for specific business functions. We will not collect personal information that has no direct connection to the current service functions, nor will we compel you to consent to the collection of non-essential information through bundled authorization.',
            'The following is a detailed list of the types of personal information we may collect and their specific scope:',
          ],
          title: 'What Personal Information We Collect',
        },
        {
          bullets: [
            'Account Services: Processing your registration information and authentication credentials to create and maintain your GoodJob.Guide account, providing login, session management, and account security protection. Legal basis: Performance of service contract.',
            'Community Services: Processing posts, comments, and interaction data you publish to provide content display, search, recommendation, and information feed services. Legal basis: Performance of service contract.',
            'Security Protection: Processing device information, IP addresses, and behavioral logs to identify abnormal logins, prevent malicious attacks, implement rate limiting, and conduct anti-fraud detection. Legal basis: Protecting the legitimate interests of the Platform and its users.',
            'Content Governance: Processing reports, user behavior records, and content data to enforce community rules, address non-compliant content, and maintain community order. Legal basis: Compliance with legal obligations and protection of public interest.',
            'Compliance Auditing: Retaining necessary operational logs and processing records to fulfill legally mandated record-keeping obligations and to respond to potential regulatory inspections or legal proceedings. Legal basis: Compliance with legal obligations.',
            'Service Improvement: Conducting anonymized statistical analysis of usage data to improve product functionality, optimize user experience, and evaluate service quality. Legal basis: Legitimate business interests (anonymization measures have been applied).',
          ],
          paragraphs: [
            'We process your personal information based on the following explicit purposes, and have determined an appropriate legal basis for each processing activity:',
            'We undertake not to use your personal information for any purpose other than those stated above. Should processing purposes need to change due to business development, we will promptly update this Policy and obtain your consent again.',
          ],
          title: 'Processing Purposes and Legal Basis',
        },
        {
          bullets: [
            'Infrastructure Service Providers: Cloud computing, CDN, and database hosting service providers that we use. These providers only access data within the scope of providing technical infrastructure services and are bound by strict data processing agreements.',
            'Third-Party Authentication Services: When you choose to log in using Google or GitHub OAuth, the relevant authentication information is transmitted directly between you and the third-party service provider. We only receive the necessary identification information after authorization.',
            'Legal and Regulatory Requirements: In circumstances where laws and regulations explicitly require it, where government authorities make requests through legally prescribed procedures, or where it is genuinely necessary to protect the personal or property safety of the Platform and its users, we may disclose specific personal information to the relevant authorities.',
            'Dispute Resolution: In the course of handling copyright complaints, infringement disputes, or legal proceedings, it may be necessary to provide essential user information to relevant parties or judicial authorities.',
          ],
          paragraphs: [
            'We place great importance on the security of your personal information. We will not sell your personal information, nor will we share your personal information with any third party for profit. Only in the following limited circumstances may we share some of your personal information with third parties:',
            'In any sharing scenario, we will follow the principle of minimum necessity, providing only the least amount of information necessary to achieve the specific purpose, and require the recipient to adopt security protection measures no less stringent than those described in this Policy.',
          ],
          title: 'Sharing and Disclosure of Personal Information',
        },
        {
          bullets: [
            'Account Information: Retained for 30 days from the date you deactivate your account (to allow you to change your mind and recover it), after which it will be irreversibly deleted or thoroughly anonymized.',
            'Community Content Data: Deleted within a reasonable period after you actively delete it or deactivate your account. However, due to compliance requirements (such as involvement in reports, complaints, or legal proceedings), relevant records may be retained for an extended period within the scope of legal obligations.',
            'Security and Log Data: Server access logs are retained for 180 days by default for security auditing and anomaly investigation, and are automatically deleted or anonymized upon expiration.',
            'Compliance Records: Operational records related to content moderation, report handling, and law enforcement assistance are retained for no less than six months in accordance with laws such as the Cybersecurity Law.',
          ],
          paragraphs: [
            'We retain your personal information only for the minimum period necessary to fulfill the processing purposes. After the retention period expires, we will delete or anonymize the personal information. Specific retention periods are as follows:',
          ],
          title: 'Data Storage and Retention Periods',
        },
        {
          bullets: [
            'Data Transmission Encryption: All communications between clients and servers use HTTPS/TLS encryption to prevent data from being intercepted or tampered with during transmission.',
            'Password Security: User passwords are stored using a dual-protection scheme of SHA-256 preprocessing and bcrypt encryption, ensuring that original passwords cannot be recovered even in the event of a database breach.',
            'Access Control: A strict Role-Based Access Control (RBAC) system ensures that only authorized personnel can access personal information within the scope of their responsibilities.',
            'Security Auditing: Comprehensive operational audit logs record all access to and operations involving personal information, ensuring full traceability.',
            'Rate Limiting and Anti-Attack Measures: Multi-layer rate limiting is implemented through the API gateway (by IP, user ID, and path granularity), combined with IP blacklist/whitelist mechanisms to prevent malicious attacks.',
            'Security Incident Response: A data security incident emergency response mechanism has been established. In the event of an actual or potential personal information breach, corruption, or loss, we will promptly take remedial measures and notify affected users in accordance with legal requirements.',
          ],
          paragraphs: [
            'We employ industry-standard security technologies and management measures to protect your personal information against unauthorized access, disclosure, use, modification, corruption, or loss. Key security measures include:',
            'Although we make every effort to protect your personal information, the internet environment is not 100% secure. We recommend that you keep your account credentials safe, enable Two-Factor Authentication, avoid logging in on public networks, and update your password regularly.',
          ],
          title: 'Data Security Measures',
        },
        {
          bullets: [
            'Essential Cookies: Cookies necessary for core functions such as maintaining your login state (session cookie, name: gj_sid) and remembering language preferences. These cookies cannot be disabled; otherwise, the Services will not function properly.',
            'Functional Cookies: Used to remember your interface preference settings (such as sidebar state, theme selection, etc.) to enhance your experience.',
            'Security Cookies: Security-related cookies used to implement rate limiting and prevent Cross-Site Request Forgery (CSRF) attacks.',
          ],
          paragraphs: [
            'The Platform uses cookies and similar technologies to provide and improve the Services. Cookies are small text files stored on your device that help us recognize your session state and preference settings. The types of cookies we use include:',
            'We do not use any third-party cookies for advertising tracking or cross-site behavioral analysis. You can manage or delete cookies through your browser settings, but doing so may result in some features not functioning properly.',
          ],
          title: 'Cookies and Similar Technologies',
        },
        {
          paragraphs: [
            'GoodJob.Guide does not provide services to minors under the age of fourteen. We will not knowingly collect personal information from minors under the age of fourteen. If we discover that personal information of a minor under fourteen has been collected without the consent of a guardian, we will delete the relevant data as soon as possible.',
            'In accordance with Article 31 of the Personal Information Protection Law, the processing of personal information of minors under the age of fourteen requires the consent of the minor\'s parent or other guardian, and dedicated personal information processing rules must be established. If you are a guardian of a minor and discover that the minor\'s personal information has been processed by the Platform, please contact us using the contact information provided at the end of this Policy.',
          ],
          title: 'Protection of Minors\' Personal Information',
        },
        {
          paragraphs: [
            'The Platform\'s servers are located within the territory of the People\'s Republic of China. In principle, the personal information we collect will be stored and processed domestically.',
            'In the following circumstances, your personal information may need to be transferred cross-border: technical data transmission when using overseas cloud infrastructure or CDN services; interaction of authentication information with overseas service providers when you choose to log in using overseas OAuth services such as Google or GitHub.',
            'For personal information that must be transferred cross-border, we will strictly comply with the provisions of Chapter III, Section 3 of the Personal Information Protection Law, and ensure the security of your personal information through one or more of the following measures: passing the security assessment organized by the national cyberspace administration; obtaining personal information protection certification from a professional institution; entering into a standard contract with the overseas recipient specifying the rights and obligations of both parties; and other conditions prescribed by laws and regulations. When cross-border transfers are involved, we will clearly inform you of the recipient\'s name, contact information, processing purposes, processing methods, types of personal information, and the means by which you can exercise your rights with the recipient.',
          ],
          title: 'Cross-Border Transfer of Personal Information',
        },
        {
          bullets: [
            'Right to Know and Right to Decide: You have the right to be informed about how we process your personal information and to make decisions regarding the processing of your personal information.',
            'Right of Access and Right to Copy: You have the right to access and copy your personal information in accordance with the law. You may submit access and export requests through the "Data Rights Center."',
            'Right of Rectification and Supplementation: When you discover that the personal information we process is inaccurate or incomplete, you have the right to request rectification or supplementation.',
            'Right of Erasure: Under circumstances prescribed by law, you have the right to request that we delete your personal information, including when: the processing purpose has been achieved or cannot be achieved; we cease providing products or services; the retention period has expired; you withdraw consent; or we process personal information in violation of laws and regulations.',
            'Right to Withdraw Consent: You have the right to withdraw your previously given consent at any time. Withdrawing consent does not affect the validity of personal information processing activities carried out prior to the withdrawal based on consent.',
            'Right to Account Deactivation: You have the right to deactivate your GoodJob.Guide account. After account deactivation, we will process your personal information in accordance with the periods and methods specified in this Policy.',
            'Right to Complain: If you believe that our processing of your personal information has infringed upon your legitimate rights and interests, you have the right to file complaints or reports with the departments responsible for personal information protection.',
          ],
          paragraphs: [
            'In accordance with the Personal Information Protection Law and other applicable laws and regulations, you are entitled to the following rights with respect to your personal information:',
            'You may exercise the above rights through the "Data Rights Center" (/data-rights). We will respond within 15 business days of receiving your request and complete processing within 30 days (complex requests may be extended to 60 days, in which case we will provide a written explanation of the reason for the extension).',
          ],
          title: 'Your Personal Information Rights',
        },
        {
          paragraphs: [
            'We may revise this Privacy Policy from time to time. When material changes occur (such as changes to processing purposes, processing methods, or your rights), we will notify you through prominent means such as in-platform notifications, pop-up alerts, or email before the changes take effect, and obtain your consent again (where required by law).',
            'For non-material changes, we will update the Policy content on this page and indicate the latest revision date. We recommend that you review this Policy periodically to stay informed.',
            'If you continue to use the Services after the Policy changes take effect, you are deemed to have fully read and agreed to the updated Privacy Policy. If you do not agree with the changes, please discontinue your use of the Services and contact us to deactivate your account.',
          ],
          title: 'Policy Updates',
        },
        {
          paragraphs: [
            'If you have any questions, suggestions, or complaints regarding this Privacy Policy, or wish to exercise your personal information rights, please contact us through the following channels:',
            'Report Email: report@goodjob.guide — For submitting reports of non-compliant content, infringement complaints, and security-related issues.',
            'Technical Support Email: support@goodjob.guide — For account issues, feature inquiries, appeals, and data rights requests.',
            'General Contact Email: contact@goodjob.guide — For business cooperation, legal matters, media inquiries, and other general questions.',
            'We will respond to your request or inquiry as soon as possible, typically within 15 business days.',
            'If you are not satisfied with our response, you have the right to file a complaint or report with the department responsible for personal information protection in your jurisdiction.',
          ],
          title: 'Contact Us',
        },
      ],
      slug: 'privacy',
      summary: 'In accordance with the Personal Information Protection Law and other laws and regulations, this policy provides a detailed description of GoodJob.Guide\'s data collection scope, processing purposes, legal basis, sharing rules, storage security, cookie usage, protection of minors, cross-border transfers, and your personal information rights.',
      tags: ['PIPL', 'Personal Information Protection Law', 'Cybersecurity Law', 'Data Security Law', 'Privacy', 'Cross-Border Data', 'Data Minimization', 'Cookies', 'Protection of Minors'],
      title: 'Privacy Policy',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 2. Terms of Service (/terms)
    // ============================================================
    {
      category: 'privacy-data',
      highlights: ['Agreement Acceptance', 'Account Management', 'Content License', 'Platform Services', 'Intellectual Property', 'Disclaimer', 'Limitation of Liability', 'Violation Handling', 'Termination', 'Dispute Resolution'],
      path: '/terms',
      sections: [
        {
          paragraphs: [
            'Welcome to the professional community services provided by GoodJob.Guide (hereinafter referred to as "the Platform" or "we"). These Terms of Service (hereinafter referred to as "this Agreement") constitute a contract between you (hereinafter referred to as "User" or "you") and the operator of GoodJob.Guide regarding your use of the Platform\'s services.',
            'Before registering an account or using the Services, please carefully read and fully understand all provisions of this Agreement, particularly those involving disclaimers, limitation of liability, dispute resolution, and other clauses that may significantly affect your rights (highlighted in bold). By clicking "Agree" or "Register," or by otherwise actually using the Services, you acknowledge that you have read, understood, and agreed to be bound by this Agreement.',
            'If you are under the age of eighteen, please read this Agreement under the supervision of your legal guardian and obtain their consent before using the Services.',
          ],
          title: 'Acceptance and Effectiveness of the Agreement',
        },
        {
          bullets: [
            'Each user may register only one GoodJob.Guide account. Registering multiple accounts to evade penalties, manipulate votes, spam, or for other prohibited purposes is strictly forbidden.',
            'You must use a valid email address for registration and keep your account credentials secure. We strongly recommend enabling Two-Factor Authentication (2FA) to enhance your account security.',
            'You may not transfer, rent, lend, or share your account with others in any form. You are solely responsible for all consequences arising from the use of your account by others.',
            'If you discover that your account has been compromised or is at security risk, please immediately reset your password or contact customer support.',
            'You may apply to deactivate your account at any time through the "Data Rights Center." After account deactivation, your data will be handled in accordance with the Privacy Policy.',
          ],
          paragraphs: [
            'When registering and using a GoodJob.Guide account, you shall comply with the following rules:',
          ],
          title: 'Account Registration and Management',
        },
        {
          bullets: [
            'You warrant that the content you publish is original or that you have obtained proper legal authorization, and that it does not infringe upon any third party\'s intellectual property rights, privacy rights, portrait rights, or other legitimate rights and interests.',
            'The copyright and other intellectual property rights of the content you publish remain with you (or the original rights holder). However, by publishing content, you grant GoodJob.Guide a worldwide, non-exclusive, royalty-free, sublicensable, and transferable license to display, distribute, promote, reproduce, adapt (such as format conversion, summary generation), and store such content within the scope of providing the Services. This license terminates when you delete the relevant content or deactivate your account (except where retention is required by law).',
            'You understand and agree that the Platform may review your published content, adjust its display scope, or take other necessary measures for purposes of content governance, security review, and legal compliance.',
            'Any content you publish does not represent the position or views of GoodJob.Guide. The Platform does not assume any warranty responsibility for the truthfulness, accuracy, or completeness of user-generated content.',
          ],
          paragraphs: [
            'GoodJob.Guide respects users\' content creation rights. The following rules apply to the content you publish on the Platform (including but not limited to posts, comments, images, etc.):',
          ],
          title: 'User Content and Content License',
        },
        {
          bullets: [
            'Post Publishing and Browsing: Including the publishing, editing, deleting, and browsing of both identified and anonymous posts.',
            'Community Interaction: Including commenting, replying, liking, bookmarking, and other interactive features.',
            'Circle Features: Including joining circles, participating in circle discussions, and other community group features.',
            'Search and Discovery: Including searching and browsing content by region, industry, company, tags, and other dimensions.',
            'Personal Center: Including personal profile management, preference settings, privacy configuration, and other features.',
          ],
          paragraphs: [
            'GoodJob.Guide provides you with the following professional community services (specific features are subject to what is actually available):',
            'We may periodically adjust, upgrade, or suspend certain features of the Services. We shall not be liable for service interruptions or feature changes that are not caused by our intentional misconduct or gross negligence; however, we will make reasonable efforts to notify affected users in advance.',
            'The content provided on the Platform (including posts, comments, and discussions published by other users) is for reference purposes only and does not constitute any form of career advice, legal consultation, or investment advice. You should make decisions based on your own independent judgment and assume the associated risks.',
          ],
          title: 'Platform Services and Limitations',
        },
        {
          paragraphs: [
            'The intellectual property rights in GoodJob.Guide\'s name, logo, interface design, software code, database architecture, algorithmic models, and other Platform-owned content belong to the operator of GoodJob.Guide and are protected under the Copyright Law and Trademark Law of the People\'s Republic of China.',
            'Without the written permission of GoodJob.Guide, you may not reproduce, distribute, display, mirror, upload, or download any content from the Platform in any manner, nor may you reverse-engineer, decompile, or disassemble the Platform, nor use any automated tools (such as crawlers, scripts) to batch access or scrape data and content from the Platform.',
            'If a third party files an intellectual property infringement complaint against content you have published on the Platform, the Platform will handle it in accordance with the procedures set forth in the Copyright Policy and will notify you during the process.',
          ],
          title: 'Intellectual Property',
        },
        {
          paragraphs: [
            'The Platform provides the Services on an "as is" and "as available" basis and makes no warranties, either express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, non-infringement, security, or availability.',
            'We do not guarantee that the Services will be uninterrupted, error-free, or completely secure. We shall not be liable for service interruptions caused by force majeure events (including but not limited to natural disasters, government actions, cyberattacks, system failures, etc.).',
            'We do not assume any review obligation or warranty responsibility for the truthfulness, legality, or accuracy of content published by other users. If you suffer losses due to the actions of other users, you should assert your rights directly against the infringing party.',
            'To the maximum extent permitted by law, GoodJob.Guide shall not be liable for any indirect, incidental, special, punitive, or consequential damages (including but not limited to loss of profits, data loss, loss of goodwill, etc.) arising from the use of or inability to use the Services, regardless of whether we have been advised of the possibility of such damages.',
          ],
          title: 'Disclaimers and Limitation of Liability',
        },
        {
          bullets: [
            'Warning Notice: A written warning is issued for first-time or minor violations and recorded in the account file.',
            'Content Disposition: Measures such as rate-limiting, collapsing, delisting, or deleting non-compliant content.',
            'Account Restrictions: Measures such as temporary muting, feature restrictions, or freezing of non-compliant accounts.',
            'Account Ban: Permanent ban for seriously or repeatedly non-compliant accounts.',
            'Legal Action: Reporting suspected illegal or criminal activities to the relevant authorities and cooperating with investigations as required by law.',
          ],
          paragraphs: [
            'If you violate this Agreement or the Community Rules or other Platform rules, GoodJob.Guide reserves the right to take one or more of the following measures based on the nature and severity of the violation:',
            'All disposition decisions will be documented with the reason for the action, the applicable rule, and the time of the action. You have the right to challenge a disposition decision through the "Appeals Mechanism."',
          ],
          title: 'Handling of Violations',
        },
        {
          bullets: [
            'You voluntarily deactivate your account.',
            'Your account is permanently banned due to serious violations.',
            'You have not logged in for 12 consecutive months and the Platform, after prior notification, removes dormant accounts.',
            'Termination is required by applicable laws and regulations.',
          ],
          paragraphs: [
            'Your service relationship with GoodJob.Guide may be terminated under the following circumstances:',
            'After the termination of the service relationship, we will handle your personal information in accordance with the Privacy Policy. The provisions of this Agreement regarding intellectual property, disclaimers, limitation of liability, and dispute resolution shall survive the termination of this Agreement.',
          ],
          title: 'Service Termination',
        },
        {
          paragraphs: [
            'The formation, validity, interpretation, performance, and dispute resolution of this Agreement shall be governed by the laws and regulations of the mainland region of the People\'s Republic of China (excluding conflict of law rules).',
            'Any dispute arising out of or relating to this Agreement shall first be resolved through amicable negotiation between the parties. If negotiation fails, either party may institute proceedings in a court of competent jurisdiction at the location of the operator of GoodJob.Guide.',
            'If any provision of this Agreement is found to be invalid or unenforceable, the validity of the remaining provisions shall not be affected. The invalid or unenforceable provision shall be modified to make it valid and enforceable to the maximum extent possible while preserving the original intent of the provision.',
            'This Agreement constitutes the entire agreement between you and GoodJob.Guide regarding your use of the Services and supersedes all prior oral or written agreements between the parties on the same subject matter.',
          ],
          title: 'Governing Law and Dispute Resolution',
        },
      ],
      slug: 'terms',
      summary: 'Sets forth GoodJob.Guide\'s scope of services, account management rules, user content licensing, intellectual property protection, disclaimers, limitation of liability, violation handling, service termination conditions, and dispute resolution mechanisms.',
      tags: ['Terms of Service', 'Service Agreement', 'Dispute Resolution', 'Limitation of Liability', 'Intellectual Property', 'Content License'],
      title: 'Terms of Service',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 3. Community Rules (/community-rules)
    // ============================================================
    {
      category: 'community',
      highlights: ['Code of Conduct', 'Prohibited Content', 'Prohibited Behavior', 'Anonymous Posting Rules', 'Enforcement Tiers', 'Reporting Mechanism', 'Right to Appeal'],
      path: '/community-rules',
      sections: [
        {
          paragraphs: [
            'GoodJob.Guide is committed to building an open, authentic, and supportive community for working professionals. We believe that genuine sharing of professional experiences can help every practitioner make better career decisions. To maintain a healthy community atmosphere, all users are expected to comply with these Community Rules when using the Platform.',
            'These Rules apply to all your activities on GoodJob.Guide, including but not limited to publishing posts, making comments, participating in circle discussions, using the anonymous feature, and interacting with other users. Violation of these Rules may result in content disposition or account restrictions.',
          ],
          title: 'General Provisions and Scope',
        },
        {
          bullets: [
            'Respect Others: Respect the dignity and legitimate rights and interests of every member of the community. Rational discussion of viewpoints and facts is encouraged, but personal attacks, insults, verbal abuse, or malicious disparagement of others is prohibited.',
            'Be Truthful: Sharing and discussion based on genuine experience and objective facts is encouraged. Do not intentionally publish false or misleading information. When citing data or facts, we recommend attributing the source.',
            'Presume Good Faith: Apply the principle of good faith when interpreting others\' viewpoints. For statements that may be ambiguous, try to interpret them charitably rather than assume malicious intent.',
            'Constructive Feedback: Constructive criticism and feedback are encouraged; negativity for the sake of negativity is discouraged. Discussions should focus on facts, logic, and solutions.',
            'Privacy Awareness: When sharing professional experiences, be mindful of protecting the privacy of third parties (colleagues, supervisors, companies, etc.). Avoid publishing detailed personal information that could allow others to be identified.',
          ],
          paragraphs: [
            'All users shall adhere to the following code of conduct when using GoodJob.Guide:',
          ],
          title: 'Code of Conduct',
        },
        {
          bullets: [
            'Illegal Information: Including but not limited to content that incites subversion of state power, endangers national security, promotes terrorism or extremism, incites ethnic hatred or discrimination, disseminates obscene or pornographic material, promotes gambling, or advocates violent crimes, or any other content that violates laws and regulations.',
            'Hate and Discriminatory Content: Content that attacks, disparages, or incites violence against specific groups based on race, ethnicity, nationality, gender, sexual orientation, religious belief, disability status, age, or other protected characteristics.',
            'Harassment and Bullying: Persistent harassment, threatening, intimidation, stalking, cyberbullying, or organized attacks against specific individuals. This includes repeated malicious behavior targeting the same user across multiple posts or comments.',
            'Privacy Violations: Publicly disclosing another person\'s real name, identification number, home address, phone number, photographs, or other personal information without their consent (doxxing). Inferring and disclosing another person\'s identity by piecing together publicly available information is also prohibited.',
            'Impersonation and Fraud: Publishing information while impersonating others (including other users, public figures, company representatives, etc.). Publishing fake job listings, phishing links, or content that in any way misleads others regarding the security of their property.',
            'False and Misleading Information: Deliberately fabricating or spreading false company information, salary data, work experience, or other content that could mislead others into making significant decisions.',
            'Spam and Commercial Promotion: Unauthorized commercial advertisements, marketing promotions, pyramid scheme recruitment, or post flooding. Repeatedly posting identical or highly similar content.',
            'Content Harmful to Minors: Any content involving sexual implications, exploitation, violence, or other harm toward minors.',
            'Malware and Security Threats: Distributing viruses, trojans, malicious links, or other content that may endanger users\' devices or data security.',
          ],
          paragraphs: [
            'The following content is strictly prohibited on GoodJob.Guide. Publishing such content will result in immediate removal and may lead to account restrictions or bans:',
          ],
          title: 'Prohibited Content',
        },
        {
          bullets: [
            'Penalty Evasion: Using new accounts, proxy IPs, or other technical means to circumvent enforcement actions imposed on non-compliant accounts.',
            'Report Abuse: Maliciously submitting false reports in an attempt to exploit the reporting mechanism to suppress legitimate users or disrupt Platform operations.',
            'Vote Manipulation: Using multiple accounts or automated tools to manipulate likes, bookmarks, or other engagement metrics on posts.',
            'Scraping and Automation: Using unauthorized automated tools (crawlers, scripts, etc.) to batch access, scrape, or publish content.',
            'Service Interference: Interfering or attempting to interfere with the normal operation of GoodJob.Guide\'s services in any manner, including but not limited to launching denial-of-service attacks or exploiting system vulnerabilities.',
          ],
          paragraphs: [
            'In addition to prohibited content, the following behaviors are also prohibited on GoodJob.Guide:',
          ],
          title: 'Prohibited Behavior',
        },
        {
          bullets: [
            'Anonymity Does Not Mean Impunity: Anonymous posting does not exempt you from the obligation to comply with these Community Rules and applicable laws and regulations. All content standards that apply to identified posts equally apply to anonymous posts.',
            'Board Isolation: You have an independent anonymous identity in each board. Anonymous identities across different boards are mutually independent, and other users cannot link your anonymous posts across boards.',
            'Consistency Guarantee: Within the same board, your anonymous identity remains consistent to ensure the coherence and traceability of discussions.',
            'Internal Traceability: Although other users cannot identify your real identity, the Platform may trace the real author of anonymous posts when necessary (such as when handling serious violations, responding to law enforcement requests, or resolving legal disputes).',
            'No Abuse of Anonymity: Using the anonymous feature for harassment, defamation, rumor-spreading, or other prohibited activities is strictly forbidden. Abuse of the anonymous feature will result in the revocation of anonymous posting privileges.',
          ],
          paragraphs: [
            'GoodJob.Guide provides an anonymous posting feature designed to allow users to share genuine professional experiences and insights more freely. When using the anonymous feature, please observe the following rules:',
          ],
          title: 'Anonymous Posting Rules',
        },
        {
          bullets: [
            'Tier 1 (Reminder and Guidance): For first-time minor violations or well-intentioned but inappropriate behavior. Measures include: sending a reminder notification, collapsing content, or reducing distribution weight. The goal is to help users understand the rules and self-correct.',
            'Tier 2 (Content Removal and Short-Term Restrictions): For clear violations of Community Rules that have not yet reached a severe level. Measures include: deleting non-compliant content, temporary muting (1–7 days), and restricting the use of specific features.',
            'Tier 3 (Account Restrictions and Long-Term Muting): For repeated violations or violations of a more serious nature. Measures include: long-term muting (7–30 days), restricting most account features, and revoking anonymous posting privileges.',
            'Tier 4 (Account Ban): For serious violations, repeat offenders, or behavior that causes significant harm to the community. Measures include: permanent account ban, removal of all non-compliant content, and retention of enforcement records for ban evasion detection.',
            'Tier 5 (Legal Action): For behavior suspected of constituting criminal offenses. Measures include: permanent account ban with evidence preservation, reporting of illegal activity to the relevant authorities, and cooperation with judicial investigations.',
          ],
          paragraphs: [
            'GoodJob.Guide implements a tiered enforcement mechanism based on the nature, severity, and frequency of violations. Each tier has clearly defined applicability criteria:',
            'Enforcement tiers may be escalated due to accumulated violations. For example, repeated Tier 1 violations may result in direct escalation to Tier 2 or higher. All enforcement decisions are documented with the reason, applicable rule, time of action, and responsible personnel to ensure a complete audit trail.',
          ],
          title: 'Enforcement Tiers',
        },
        {
          paragraphs: [
            'If you discover content or behavior that violates the Community Rules, please submit a report using the "Report" button next to the post or comment. You may also submit a more detailed report through the "Reporting Center" (/reporting).',
            'When submitting a report, please provide specific links to and descriptions of the non-compliant content whenever possible. Complete report information helps expedite the handling process. Urgent situations involving threats to personal safety or serious illegal activity will be processed through a priority channel.',
            'We encourage responsible reporting and reserve the right to take restrictive measures against malicious abuse of the reporting mechanism. The identity of reporters will be kept strictly confidential and will not be disclosed to the reported party.',
          ],
          title: 'Reporting Mechanism',
        },
        {
          paragraphs: [
            'If you disagree with the Platform\'s content disposition decision or account restriction measures, you have the right to submit an appeal through the "Appeals Mechanism" (/appeals). The Platform commits to processing each appeal in accordance with published timelines and procedures.',
            'During the appeal process, you may submit supplementary explanations and supporting evidence. You will be notified of the appeal result via in-platform notification or email. Submitting an appeal does not guarantee that the original decision will be reversed; the Platform will make an independent judgment based on the rules and evidence.',
          ],
          title: 'Right to Appeal',
        },
      ],
      slug: 'community-rules',
      summary: 'Defines GoodJob.Guide\'s code of conduct, prohibited content and behavior, anonymous posting rules, tiered enforcement mechanism, reporting process, and right to appeal.',
      tags: ['Community Rules', 'Code of Conduct', 'Content Governance', 'Anonymous Posting', 'Reporting', 'Appeals', 'Tiered Enforcement'],
      title: 'Community Rules',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 4. Content Policy (/content-policy)
    // ============================================================
    {
      category: 'community',
      highlights: ['Content Standards', 'High-Risk Content Identification', 'Review Process', 'Platform Enforcement Actions', 'Human Review', 'AI Content Governance', 'Transparency'],
      path: '/content-policy',
      sections: [
        {
          paragraphs: [
            'This Content Policy is designed to provide unified, transparent, and enforceable operational standards for GoodJob.Guide\'s content review and enforcement activities. This policy ensures "equal treatment for similar issues" and prevents inconsistent outcomes arising from subjective differences among reviewers.',
            'The core objectives of content governance are: maintaining community order and user safety, ensuring the normal dissemination of lawful content, and guaranteeing the traceability and appealability of enforcement processes. This Policy, together with the Community Rules, constitutes GoodJob.Guide\'s content governance framework.',
          ],
          title: 'Policy Purpose and Principles',
        },
        {
          bullets: [
            'Legality Standard: All content must comply with the laws and regulations of the People\'s Republic of China and must not contain information prohibited by law.',
            'Truthfulness Standard: Sharing based on genuine experience is encouraged. Deliberately fabricated false information or seriously misleading content will be flagged or removed. However, the Platform acknowledges the subjectivity of personal experience and will not deem content "false information" solely because others disagree with a viewpoint.',
            'Relevance Standard: Content should have a reasonable connection to workplace topics. Purely commercial promotions, off-topic spam, or low-quality repetitive content may have its distribution weight reduced or be removed.',
            'Civility Standard: Expression should be civil and rational. Direct and sharp criticism and discussion are permitted, but personal attacks, insults, verbal abuse, or malicious harassment are not.',
            'Privacy Standard: When sharing workplace experiences, users should be mindful of third-party privacy. Sensitive personal information that could directly identify a specific individual should not be published (unless such information is publicly available and its publication serves a legitimate public interest).',
          ],
          paragraphs: [
            'GoodJob.Guide applies the following fundamental standards to content on the Platform:',
          ],
          title: 'Content Standards',
        },
        {
          bullets: [
            'Content Involving Illegal or Criminal Activity: Any content that may violate criminal or administrative laws, including but not limited to content related to terrorism, extremism, obscenity and pornography, gambling, narcotics, etc. Such content will be removed immediately upon discovery and reported to the relevant authorities in accordance with the law.',
            'Serious Rumors and Misinformation: False information that may cause public panic, disrupt market order, or seriously damage others\' reputations. Particularly unverified information regarding major public events, significant corporate scandals, and other sensitive topics.',
            'Content Subject to Infringement Disputes: Content involving copyright, trademark, or trade secret infringement complaints, or content involving disputes over right of reputation or right to privacy. Such content is handled through the "notice and takedown" mechanism.',
            'Deepfake and Fabricated Content: Highly realistic fabricated content generated using AI or other technologies, including but not limited to deepfake company reviews, forged salary screenshots, and fabricated interview experiences.',
            'Content Posing Risks to Minors: Any content that may cause physical or psychological harm to minors, or that involves any form of exploitation or abuse of minors. A zero-tolerance policy applies to such content.',
            'Severe Cyberbullying Content: Organized attacks, doxxing, persistent harassment, or incitement to violence against specific individuals. This includes publishing others\' private information and inciting offline harassment.',
            'Coordinated Inauthentic Behavior: Multiple accounts acting in coordination to spam, manipulate votes, astroturf, or engage in organized dissemination of false information.',
          ],
          paragraphs: [
            'The following types of content are identified as high-risk and will trigger priority review and stricter enforcement procedures:',
          ],
          title: 'High-Risk Content Identification',
        },
        {
          bullets: [
            'Automated Screening: The system performs automated scans on newly published content to detect obviously non-compliant keywords, links, and media content. Automated screening results serve only as warning flags and do not directly trigger final enforcement actions.',
            'Risk Grading: Based on screening results and content characteristics, content is flagged as low-risk, medium-risk, or high-risk. High-risk content is prioritized for human review.',
            'Human Review: Trained content reviewers examine flagged content to determine whether it violates Community Rules or laws and regulations and decide on appropriate enforcement measures.',
            'Secondary Review: For contested review decisions, a senior reviewer or legal team may conduct a secondary review. Complex cases involving reputation disputes, infringement controversies, and similar matters are routed to a dedicated review channel.',
          ],
          paragraphs: [
            'GoodJob.Guide\'s content review process includes the following stages:',
            'During the review process, reviewers shall adhere to the following principles: evidence-first (make judgments based on specific content rather than speculation), conservative approach (for content where reasonable dispute exists, prefer rate-limiting over deletion), and consistency (apply the same standards to similar issues).',
          ],
          title: 'Review Process',
        },
        {
          bullets: [
            'Rate-Limiting (Reduce): Reduces the distribution weight of content in information feeds and recommendations without affecting access via direct link. Applicable to lower-quality content that does not clearly violate the rules, or content that is disputed but not yet adjudicated. Rate-limiting does not require author notification (but the author can view it in the content status).',
            'Collapsing (Collapse): Displays content in a collapsed state, requiring users to actively click to expand. Applicable to content that has generated controversy or approaches the boundary of a violation. The author will receive a collapse notification.',
            'Delisting (Hide): Removes content from all public access points, making it visible only to the author and reviewers. Applicable to content suspected of violating rules but requiring further investigation. The author will receive a delisting notification and an appeal entry point.',
            'Removal (Remove): Formally removes content after a violation has been confirmed. The Platform will retain an evidentiary snapshot of the content for audit purposes and potential legal proceedings. The author will receive a removal notification, violation explanation, and an appeal entry point.',
            'Account Freeze (Freeze): Temporarily or permanently restricts all or some account functions. Applicable to serious or repeated violations. Temporary freeze duration is 1–30 days; permanent freeze applies to extremely serious violations.',
            'Account Ban (Ban): Permanently terminates all account functions and removes non-compliant content. Applicable to the most serious violations (such as suspected criminal activity, severe threats to community safety, etc.). Ban decisions may be reviewed through the appeals process.',
          ],
          paragraphs: [
            'The Platform may take the following enforcement actions based on the nature and severity of the non-compliant content. Each enforcement action has clearly defined applicable scenarios and operational specifications:',
            'Every enforcement action must leave a complete audit record in the system, including: time of action, responsible personnel, reason for the action (linked to the applicable rule), type of action, and notification record. All enforcement records are available for subsequent appeals and internal audits.',
          ],
          title: 'Platform Enforcement Actions',
        },
        {
          paragraphs: [
            'In the following scenarios, the Platform must ensure human reviewer involvement and must not make final decisions solely based on automated system judgments:',
            'Cases involving copyright infringement complaints and counter-notifications; content involving disputes over right of reputation or right to privacy; cases where users have filed appeals against enforcement decisions; serious violation cases that may trigger account freeze or ban; sensitive content involving the protection of minors; identification and determination of deepfake or fabricated content.',
            'When making decisions, human reviewers shall comprehensively consider the full context of the content, the publisher\'s historical behavior record, relevant reports and complaints, and applicable Community Rules and laws and regulations. For complex or high-impact cases, the matter should be escalated to a senior reviewer or legal team for secondary review.',
          ],
          title: 'Human Review Safeguards',
        },
        {
          bullets: [
            'AI-Generated Content Labeling: Content identified as AI-generated or AI-assisted will have a corresponding label added by the Platform to ensure information transparency. Users who believe a label is incorrect may submit feedback to request a correction.',
            'Deepfake Content Governance: Content created using deep synthesis technologies (such as AI face-swapping, voice cloning, AI-generated human images, etc.) is subject to stricter review standards. The use of deep synthesis technology to impersonate real individuals, fabricate evidence, or create false information is prohibited.',
            'Boundaries of AI-Assisted Review: The Platform may use AI tools to assist with content review (such as automated detection of non-compliant keywords and images), but AI review results serve only as supplementary references and do not directly serve as the basis for final enforcement actions. Human review must be supported in all disputed scenarios.',
            'Prohibited AI Usage: The use of AI tools to mass-generate fake posts, fabricate user reviews, simulate real user interactions, or deceive other users or manipulate community content in any way is prohibited.',
          ],
          paragraphs: [
            'With the development of artificial intelligence technology, GoodJob.Guide has established dedicated AI content governance standards:',
          ],
          title: 'AI Content Governance',
        },
        {
          paragraphs: [
            'GoodJob.Guide is committed to transparency in content governance. We will periodically publish relevant statistical data on content governance through appropriate channels, including: the number and handling status of reports, distribution trends of various types of non-compliant content, and the types and volumes of enforcement measures taken.',
            'This Content Policy will be revised from time to time based on community development, changes in laws and regulations, and user feedback. Users will be notified in advance of material revisions.',
          ],
          title: 'Transparency and Continuous Improvement',
        },
      ],
      slug: 'content-policy',
      summary: 'Defines GoodJob.Guide\'s content standards, high-risk content identification rules, review processes, enforcement action framework, human review safeguards, and AI content governance standards, ensuring consistency, transparency, and traceability in content governance.',
      tags: ['Content Policy', 'Review', 'Risk Control', 'Human Review', 'AI Governance', 'Deepfake', 'Transparency'],
      title: 'Content Policy',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 5. Appeals Mechanism (/appeals)
    // ============================================================
    {
      category: 'rights-remedy',
      highlights: ['Scope of Appeals', 'Appeals Process', 'Required Materials', 'Processing Timelines', 'Review Mechanism', 'Result Notification', 'Fairness Safeguards'],
      path: '/appeals',
      sections: [
        {
          paragraphs: [
            'GoodJob.Guide values the legitimate rights and interests of every user. If you believe that an enforcement decision made by the Platform regarding your content or account is erroneous or inappropriate, you have the right to raise an objection and request a review through this Appeals Mechanism.',
            'The Appeals Mechanism is an integral part of GoodJob.Guide\'s content governance framework, designed to ensure the fairness and error-correction capability of the governance process. We commit to taking every appeal seriously and providing a response within published timelines and procedures.',
          ],
          title: 'Appeals Mechanism Overview',
        },
        {
          bullets: [
            'Enforcement decisions involving content rate-limiting, collapsing, delisting, or removal.',
            'Enforcement decisions involving account muting, feature restrictions, freezing, or banning.',
            'Decisions revoking anonymous posting privileges.',
            'Report handling outcomes (if you are dissatisfied with the outcome of a report you submitted).',
            'For respondents in copyright complaints, objections to measures taken by the Platform pursuant to an infringement notice.',
            'Any other circumstance where you believe the Platform\'s governance decision has infringed upon your legitimate rights and interests.',
          ],
          paragraphs: [
            'The following circumstances may be appealed through this Appeals Mechanism:',
            'Appeals may be filed by the individual directly affected by the enforcement decision, or by an authorized representative with written authorization from the affected individual. Appeals by representatives must be accompanied by a power of attorney.',
          ],
          title: 'Scope and Standing',
        },
        {
          bullets: [
            'Step 1 — Submit Appeal: After receiving the enforcement notification, submit your appeal through the "Appeal" entry point in the notification or by directly visiting the "Appeals Center." Complete the appeal form, state your grounds for appeal, and attach relevant supporting evidence.',
            'Step 2 — Acknowledgment of Receipt: The system automatically generates a unique ticket number upon receipt of the appeal and confirms receipt via in-platform notification or email. If the appeal materials are incomplete, you will be notified to supplement them within 7 days.',
            'Step 3 — Review and Assessment: A reviewer (different from the reviewer who made the original enforcement decision) conducts an independent review of the appeal, comprehensively considering the basis for the original decision, the grounds for appeal, and supplementary evidence.',
            'Step 4 — Decision: Based on the review findings, a conclusion is reached to uphold the original decision, modify the enforcement measures, or reverse the original decision.',
            'Step 5 — Result Notification: The appeal outcome and reasoning are communicated to the appellant via in-platform notification and email.',
          ],
          paragraphs: [
            'The appeals process includes the following steps:',
          ],
          title: 'Appeals Process',
        },
        {
          bullets: [
            'Basic Information: Your account information and the link or identifier of the content subject to enforcement.',
            'Enforcement Notification: The enforcement notification you received (the system will automatically link this).',
            'Grounds for Appeal: A detailed explanation of why you believe the original enforcement decision was inappropriate. For example: content was misjudged, the enforcement measure was disproportionate, relevant context was not considered, etc.',
            'Supporting Evidence: Evidence that supports your grounds for appeal, including but not limited to: screenshots, links, timeline explanations, third-party attestations, etc.',
            'Desired Outcome: The measures you would like the Platform to take (e.g., restore content, lift muting, etc.).',
          ],
          paragraphs: [
            'To help us process your appeal efficiently, please provide the following materials when submitting:',
            'The more complete your materials, the more efficient the processing. If the submitted materials are insufficient to support a review, the reviewer may request supplementary materials via in-platform notification. The deadline for supplementary materials is 7 calendar days from receipt of the notification; if supplementary materials are not provided within this period, a decision will be made based on available materials.',
          ],
          title: 'Required Materials',
        },
        {
          bullets: [
            'Acknowledgment of Receipt: Acknowledgment notification sent within 24 hours of receiving the appeal.',
            'Standard Case Processing: Review completed and result notified within 3 business days from the date of acknowledgment.',
            'Complex Case Processing: For complex cases involving copyright disputes, reputation disputes, or requiring multi-party investigation, the processing period may be extended to 10 business days. The appellant will be notified of the extension and the reasons therefor.',
            'Urgent Cases: For urgent situations involving threats to personal safety or serious illegal activity, a response will be provided within 12 hours.',
          ],
          paragraphs: [
            'GoodJob.Guide commits to processing appeals within the following timelines:',
            'The above timelines are target timelines. Processing times may be slightly extended under special circumstances such as surges in appeal volume, but we will make every effort to minimize waiting times.',
          ],
          title: 'Processing Timelines',
        },
        {
          paragraphs: [
            'To ensure the fairness of appeal processing, GoodJob.Guide implements a recusal system: the personnel responsible for reviewing an appeal must not be the same individual who made the original enforcement decision. This ensures the independence and objectivity of the appeal review.',
            'For particularly significant or complex cases, a secondary review may be conducted by the legal team or management. The decision of the secondary review shall be final.',
            'If you still disagree with the appeal outcome, you may seek further remedy through the following channels: submit a written request for secondary review via email (support@goodjob.guide) (limited to one per enforcement decision); seek remedy from the relevant authorities or judicial bodies in accordance with applicable laws and regulations.',
          ],
          title: 'Review Mechanism and Fairness Safeguards',
        },
        {
          paragraphs: [
            'Appeal results will be communicated simultaneously via in-platform notification and the email address you used for registration. The notification will include: appeal ticket number, summary of the original enforcement decision, appeal review conclusion (upheld / modified / reversed), specific reasoning and the applicable rule, and available subsequent remedies.',
            'If the appeal is upheld, the Platform will execute the corresponding corrective measures (such as restoring content, lifting restrictions, etc.) within 24 hours from the date of notification. If the appeal is denied, the notification will provide a detailed explanation of the reasons for denial.',
          ],
          title: 'Result Notification',
        },
      ],
      slug: 'appeals',
      summary: 'Publishes GoodJob.Guide\'s scope of appeals, complete appeals process, required materials, processing timeline commitments, independent review mechanism, and result notification methods, safeguarding users\' right to fair remedy.',
      tags: ['Appeals', 'Review', 'Remedy', 'Timelines', 'Fairness', 'Recusal System'],
      title: 'Appeals Mechanism',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 6. Copyright Policy (/copyright)
    // ============================================================
    {
      category: 'copyright-law',
      highlights: ['Platform Intellectual Property', 'User Content Copyright', 'Infringement Complaint Process', 'Counter-Notification', 'Repeat Infringer Policy', 'Record Retention'],
      path: '/copyright',
      sections: [
        {
          paragraphs: [
            'GoodJob.Guide respects intellectual property rights and expects all users to do the same. This Copyright Policy is formulated in accordance with the Copyright Law of the People\'s Republic of China, the Regulations on the Protection of the Right of Communication through Information Networks, and other relevant laws and regulations, with the aim of establishing a standardized and transparent copyright protection and infringement handling mechanism.',
            'This Policy applies to all content on the GoodJob.Guide platform, including but not limited to posts, comments, images, and other works published by users.',
          ],
          title: 'Policy Overview',
        },
        {
          paragraphs: [
            'The intellectual property rights in GoodJob.Guide\'s logo, name, interface design, software source code, database architecture, and original content published by the Platform (such as official announcements, help documentation, policy documents, etc.) belong to the operator of GoodJob.Guide and are protected under the Copyright Law of the People\'s Republic of China.',
            'Without the written authorization of GoodJob.Guide, no individual or organization may reproduce, distribute, display, adapt, or otherwise use the above-mentioned Platform intellectual property. GoodJob.Guide reserves the right to pursue legal liability for any infringement of its intellectual property rights in accordance with the law.',
          ],
          title: 'Platform Intellectual Property',
        },
        {
          bullets: [
            'Original content published by users on GoodJob.Guide is owned by the user who created it.',
            'By publishing content, users grant GoodJob.Guide a license to use the content within the scope of service operations (see the "User Content and Content License" clause in the Terms of Service for details).',
            'Users warrant that their published content is original or that they have obtained proper legal authorization. Users shall bear sole legal responsibility for any intellectual property disputes arising from their published content.',
            'Users may not publish on the Platform works owned by others (including but not limited to articles, images, videos, code, etc.) without authorization. Fair use (such as limited quotation for the purpose of commentary, criticism, or news reporting) shall comply with the relevant provisions of the Copyright Law.',
          ],
          paragraphs: [
            'The following copyright-related rules apply to content published by users on GoodJob.Guide:',
          ],
          title: 'User Content Copyright',
        },
        {
          bullets: [
            'The rights holder\'s real name/title and valid contact information (email address, phone number, mailing address).',
            'Materials that can prove rights ownership, including but not limited to: copyright registration certificates, proof of original creation, and power of attorney (if submitted by a representative).',
            'The name and description of the infringed work, along with the original publication location or proof of copyright.',
            'Specific links (URLs) to the allegedly infringing content, which should point to specific posts or comments.',
            'Description of Infringement: A brief explanation of why the content is believed to constitute infringement.',
            'Statement of Truthfulness: The rights holder or their representative must declare the truthfulness and accuracy of the information submitted and undertake to bear the legal consequences of any false complaints.',
            'Electronic or physical signature.',
          ],
          paragraphs: [
            'If you believe that user content on GoodJob.Guide infringes upon your copyright, please submit an infringement notice in accordance with the following requirements. The notice must contain the following essential information:',
            'Please send infringement notices to: copyright@goodjob.guide. We also accept copyright complaints submitted through the "Reporting Center" on the Platform.',
            'Please note: Incomplete infringement notices may result in processing delays. If the complaint materials lack key information, we will notify you to supplement them within 7 days; failure to supplement within that period will be treated as a withdrawal of the complaint.',
          ],
          title: 'Infringement Complaint Process',
        },
        {
          bullets: [
            'Receiving the Complaint: Within 24 hours of receiving a compliant infringement notice, an acknowledgment of receipt is issued.',
            'Preliminary Action: Within 48 hours, temporary measures are taken against the allegedly infringing content (such as delisting or restricting access), and the content publisher is notified.',
            'Notifying the Publisher: The main content of the infringement notice is forwarded to the content publisher (with the complainant\'s personal contact information redacted), informing them of their right to submit a counter-notification.',
            'Awaiting Counter-Notification: The content publisher is given 14 calendar days to submit a counter-notification.',
            'Final Disposition: If no counter-notification is received, the enforcement decision is upheld; if a valid counter-notification is received, the matter enters the dispute resolution process.',
          ],
          paragraphs: [
            'Upon receipt of a complete infringement notice, GoodJob.Guide will follow this process:',
          ],
          title: 'Infringement Notice Handling Process',
        },
        {
          bullets: [
            'The content publisher\'s real name/title and valid contact information.',
            'The link and description of the content subject to enforcement.',
            'Grounds and basis for non-infringement: For example, the content is original, authorization has been obtained, it constitutes fair use, etc.',
            'Supporting evidence: Relevant materials that can substantiate the claim.',
            'Statement of Truthfulness: A declaration that the information in the counter-notification is truthful and accurate, with a willingness to bear the legal consequences of any false statements.',
            'Electronic or physical signature.',
          ],
          paragraphs: [
            'If you, as the content publisher, believe that your content has been incorrectly identified as infringing, you have the right to submit a counter-notification. The counter-notification must contain the following information:',
            'Please send counter-notifications to: copyright@goodjob.guide, or submit through the "Appeal" entry point in the enforcement notification you received.',
            'Upon receipt of a valid counter-notification, GoodJob.Guide will forward the main content of the counter-notification to the original complainant and inform them that if they do not provide evidence of having filed a lawsuit with a court of competent jurisdiction within 14 calendar days, the Platform will restore the content that was subject to enforcement.',
          ],
          title: 'Counter-Notification (Defense) Mechanism',
        },
        {
          bullets: [
            'First Infringement: The infringing content is removed and the user receives a written warning.',
            'Second Infringement: The infringing content is removed and the user\'s publishing privileges are restricted for 30 days.',
            'Third and Subsequent Infringements: The infringing content is removed and the user\'s account is permanently banned.',
          ],
          paragraphs: [
            'GoodJob.Guide applies progressively escalating measures for repeat infringement:',
            'Infringement records are maintained in the user\'s file. If any instance among multiple infringements is subsequently determined to be a misjudgment (through the counter-notification or appeals mechanism), that instance will be removed from the infringement count.',
            'For clearly malicious large-scale infringement (such as bulk uploading of infringing content), the Platform may proceed directly to a permanent ban without following the progressive escalation process.',
          ],
          title: 'Repeat Infringer Policy',
        },
        {
          paragraphs: [
            'Complete ticket records are generated for all copyright complaint and counter-notification handling processes, including: ticket number, time of receipt, full content of the complaint/counter-notification, processing steps and timeline, processing decision and reasoning, and notification records.',
            'These records are retained in accordance with legal requirements for use in potential legal proceedings, audits, and internal reviews.',
            'For major or complex copyright disputes, GoodJob.Guide may refer the case to the legal team for professional assessment and handling. The Platform does not assume the role of factual adjudicator in copyright disputes; the final determination of infringement should be made by a judicial authority with competent jurisdiction.',
          ],
          title: 'Record Retention and Documentation',
        },
      ],
      slug: 'copyright',
      summary: 'Sets forth GoodJob.Guide\'s intellectual property protection rules, provides a standardized copyright infringement complaint and counter-notification process, establishes a progressive repeat infringer policy, and ensures comprehensive record retention.',
      tags: ['Copyright', 'Copyright Law', 'Infringement Complaint', 'Counter-Notification', 'Repeat Infringement', 'Intellectual Property'],
      title: 'Copyright Policy',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 7. Data Rights Center (/data-rights)
    // ============================================================
    {
      category: 'privacy-data',
      highlights: ['Right of Access', 'Right of Rectification', 'Right of Erasure', 'Right to Data Portability', 'Account Deactivation', 'Processing Timelines', 'Identity Verification'],
      path: '/data-rights',
      sections: [
        {
          paragraphs: [
            'In accordance with the Personal Information Protection Law of the People\'s Republic of China and other applicable laws and regulations, you, as a personal information subject, are entitled to multiple statutory rights over your personal information. GoodJob.Guide has established the "Data Rights Center" to provide you with a convenient and centralized entry point for exercising your rights, so you don\'t have to "send an email and hope for the best."',
            'You may submit various rights requests directly through the Data Rights Center, and the system will automatically generate a ticket and track processing progress. You may also submit requests via email at contact@goodjob.guide.',
          ],
          title: 'Overview',
        },
        {
          bullets: [
            'Right of Access: You have the right to know whether GoodJob.Guide has processed your personal information and the specific details of such processing. We will provide you with: the categories and content of your personal information that we hold, processing purposes, retention periods, and recipients of sharing (if any). You may submit a "Data Access Request" through the Data Rights Center.',
            'Right of Rectification: If you discover that the personal information we hold about you is inaccurate or incomplete, you have the right to request rectification or supplementation. For your profile information (nickname, bio, avatar, etc.), you may modify it directly in "Personal Settings." For other information that cannot be self-modified, please submit a "Data Rectification Request" through the Data Rights Center.',
            'Right of Erasure: Under the following circumstances, you have the right to request that we delete your personal information: the processing purpose has been achieved or cannot be achieved; we cease providing the relevant products or services; the retention period has expired; you withdraw consent and there is no other lawful basis for processing; or we process your personal information in violation of laws and regulations. Please note, however, that if laws and regulations require us to continue retention (such as compliance record-keeping obligations), or if deletion would affect ongoing legal proceedings, we may not be able to complete the deletion immediately.',
            'Right to Data Portability: You have the right to obtain a structured, commonly used, and machine-readable copy of your personal information. Exported data will include: your basic account information, profile information, published posts and comments, and preference settings. Export files will be provided in a common format (such as JSON or CSV).',
            'Right to Withdraw Consent: For personal information processing activities based on your consent, you have the right to withdraw your consent at any time. Withdrawal of consent does not affect the lawfulness of processing activities already carried out prior to the withdrawal. After withdrawing consent, we will cease the relevant processing activities, but this may result in certain features becoming unavailable.',
          ],
          paragraphs: [
            'The following are the main personal information rights you can exercise, along with their detailed descriptions:',
          ],
          title: 'Rights You Can Exercise',
        },
        {
          bullets: [
            'Within 30 days after account deactivation, you may contact us to restore your account ("cooling-off period").',
            'After the cooling-off period expires, your personal information will be irreversibly deleted or thoroughly anonymized.',
            'Necessary records related to legal compliance (such as report handling records, copyright complaint records) will continue to be retained within the scope of legal obligations.',
            'Anonymous content you published on the Platform, having been disassociated from your personal identity, may continue to exist in the community in anonymous form after deactivation.',
          ],
          paragraphs: [
            'You have the right to deactivate your GoodJob.Guide account at any time. Deactivation requests may be initiated through the "Deactivate Account" function in "Personal Settings" or submitted through the Data Rights Center.',
            'Account deactivation means permanent termination of your GoodJob.Guide services. Before deactivation, please note the following:',
          ],
          title: 'Account Deactivation',
        },
        {
          bullets: [
            'Simple Requests (such as data access, rectification, export): Completed within 15 business days.',
            'Complex Requests (such as deletion involving large volumes of data, requests requiring legal assessment): Completed within 30 calendar days. If an extension is needed, you will be notified in advance with an explanation of the reason; the extension shall not exceed an additional 30 calendar days.',
            'Account Deactivation: The 30-day cooling-off period begins immediately upon submission of the deactivation request, and data cleanup is completed within 15 business days after the cooling-off period expires.',
            'Urgent Requests (such as discovery of data breach risks): A response will be provided within 48 hours.',
          ],
          paragraphs: [
            'GoodJob.Guide commits to processing your data rights requests within the following timelines:',
            'The above timelines are calculated from the date we confirm receipt of a complete request (including successful identity verification).',
          ],
          title: 'Processing Timelines',
        },
        {
          paragraphs: [
            'To protect your personal information from unauthorized access or manipulation, we need to verify the requester\'s identity before processing data rights requests. Verification methods typically include: requiring you to submit the request through your logged-in account; receiving and entering a verification code via your registered email; and for sensitive operations (such as account deactivation, bulk data export), additional identity verification steps may be required.',
            'If we are unable to reasonably confirm the requester\'s identity, we may decline to process the request for the purpose of protecting the security of your personal information and will notify you of further verification methods available.',
          ],
          title: 'Identity Verification',
        },
        {
          paragraphs: [
            'If you are not satisfied with the outcome of a data rights request, you may seek further remedy through the following channels:',
            'Submit an appeal through the "Appeals Mechanism" (/appeals) to request an independent review. Raise an objection with our Data Protection Officer via email at contact@goodjob.guide. In accordance with Article 65 of the Personal Information Protection Law, file a complaint or report with the department responsible for personal information protection. Institute proceedings in a court of competent jurisdiction.',
          ],
          title: 'Objections and Complaints',
        },
      ],
      slug: 'data-rights',
      summary: 'Provides centralized handling of personal information rights requests including access, rectification, erasure, portability, consent withdrawal, and account deactivation, publishes processing timelines and identity verification requirements, and offers objection and complaint channels.',
      tags: ['Data Rights', 'Right of Access', 'Right of Erasure', 'Right to Data Portability', 'Account Deactivation', 'Personal Information Protection Law', 'PIPL'],
      title: 'Data Rights Center',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 8. Reporting Center (/reporting)
    // ============================================================
    {
      category: 'rights-remedy',
      highlights: ['Reportable Content', 'Reporting Methods', 'Handling Process', 'Emergency Channel', 'Anti-Abuse Mechanism', 'Reporter Protection'],
      path: '/reporting',
      sections: [
        {
          paragraphs: [
            'The Reporting Center is a key entry point of GoodJob.Guide\'s content governance framework. If you discover content or behavior on the Platform that violates laws, regulations, or the Community Rules, you may report it to us through the Reporting Center.',
            'Filing a report does not equate to assigning blame to the reported party. The Platform will conduct an independent investigation based on evidence and rules, without presuming the fault of either party before the investigation is completed. We encourage responsible reporting and oppose the abuse of the reporting mechanism.',
          ],
          title: 'Reporting Center Overview',
        },
        {
          bullets: [
            'Illegal Content: Including but not limited to content involving terrorism, extremism, obscenity and pornography, gambling, narcotics, or other content that violates laws and regulations. Such reports will be processed through a priority channel.',
            'Harassment and Cyberbullying: Persistent harassment, threats, intimidation, insults, or organized cyberbullying directed at specific individuals.',
            'Doxxing and Privacy Breaches: Disclosing another person\'s personal information without consent, inferring another person\'s identity by piecing together information, or leaking private information.',
            'Impersonation and Identity Fraud: Impersonating another person\'s identity to publish information, forging verification status, or impersonating official company representatives.',
            'Fake Job Listings and Fraud: Publishing fake job listings, phishing links, or content that in any way endangers others\' property security.',
            'Hate and Discriminatory Content: Hateful attacks or incitement to discrimination based on race, ethnicity, gender, sexual orientation, religious belief, or other characteristics.',
            'Content Harmful to Minors: Any content that may cause harm to minors or involves the abuse of minors. A zero-tolerance policy applies to such reports, and emergency handling procedures will be immediately initiated.',
            'Copyright Infringement: Unauthorized use of works owned by you or a third party. For a detailed copyright infringement complaint process, please refer to the Copyright Policy.',
            'Spam and Post Flooding: Unauthorized commercial promotions, repetitive flooding, bot-driven posting, or coordinated inauthentic behavior.',
            'Deepfake and Fabricated Content: Fabricated or misleading content produced using AI or other technologies.',
          ],
          paragraphs: [
            'The following types of content and behavior may be reported through the Reporting Center:',
          ],
          title: 'Reportable Content and Behavior',
        },
        {
          bullets: [
            'Quick Report: Click the "Report" button next to a post or comment, select the report type, and submit. Suitable for common violations.',
            'Detailed Report: Complete a detailed report form through the "Reporting Center" page, providing a full description and supporting evidence. Suitable for complex reporting scenarios.',
            'Email Report: Send report information to report@goodjob.guide. Suitable for special circumstances where reporting through the Platform is not possible.',
          ],
          paragraphs: [
            'GoodJob.Guide provides the following reporting methods:',
            'Regardless of the submission method, please provide the following information where possible to help us process the report efficiently: the specific link (URL) to the non-compliant content, a detailed description of the violation, relevant evidence (screenshots, timeline, etc.), and, if applicable, relevant legal basis or proof of rights.',
          ],
          title: 'Reporting Methods',
        },
        {
          bullets: [
            'Receiving the Report: The system automatically assigns a report type and priority. Reports involving illegal content and threats to personal safety are flagged as urgent.',
            'Preliminary Review: Reviewers conduct a preliminary verification of the reported content to determine whether temporary measures (such as rate-limiting or delisting) are warranted.',
            'In-Depth Investigation: For complex cases, an in-depth investigation is conducted, which may include reviewing context, examining the history of both the reporter and the reported party, etc.',
            'Processing Decision: Based on investigation findings, a processing decision is made, including but not limited to: no action (report not substantiated), warning, rate-limiting, content removal, account restrictions, etc.',
            'Result Notification: The processing result is communicated to both the reporter and the reported party. The notification includes the processing decision and a brief explanation of the reasoning.',
          ],
          paragraphs: [
            'The standard report handling process is as follows:',
            'Processing Timelines: Standard reports undergo preliminary review within 48 hours of receipt. Urgent reports involving personal safety, protection of minors, or serious illegal activity will receive a response within 12 hours. Particularly complex cases may require additional time, but we will provide a processing result or progress update within 5 business days.',
          ],
          title: 'Report Handling Process',
        },
        {
          bullets: [
            'Rate Limiting: An upper limit is set on the number of reports a single account can submit within a specific time period.',
            'Credibility Assessment: The system tracks the validity rate of reports. The processing priority of subsequent reports from accounts that consistently submit unsubstantiated reports may be lowered.',
            'Abuse Penalties: For malicious abuse of the reporting mechanism (such as using reports to suppress competitors, retaliatory reporting, or mass false reporting), the Platform will take measures against the abuser including warnings, restriction of reporting privileges, and up to account banning.',
            'Liability for False Reports: In accordance with the Public Security Administration Punishments Law and other relevant laws and regulations, submitting false reports may result in legal liability.',
          ],
          paragraphs: [
            'To prevent abuse of the reporting mechanism, GoodJob.Guide has implemented the following anti-abuse measures:',
          ],
          title: 'Anti-Abuse Mechanism',
        },
        {
          paragraphs: [
            'GoodJob.Guide places great importance on the safety and privacy of reporters. The identity of reporters will be kept strictly confidential and will not be disclosed to the reported party or any third party (except where otherwise required by laws and regulations).',
            'During the report handling process, the Platform will only disclose the necessary grounds for the report to the reported party and will not reveal the reporter\'s specific identity or contact information. If the processing outcome requires further cooperation from the reporter (such as proof of rights in a copyright complaint), we will communicate with the reporter separately through the ticket system.',
            'If you experience retaliation from the reported party after filing a report, please report it to us immediately. The Platform will take strict action against retaliatory behavior.',
          ],
          title: 'Reporter Protection',
        },
      ],
      slug: 'reporting',
      summary: 'Provides centralized handling of reports concerning illegal content, harassment, cyberbullying, privacy breaches, fake job listings, copyright infringement, content harmful to minors, and other categories, offering multiple reporting methods and a comprehensive handling process.',
      tags: ['Reporting', 'Compliance', 'Risk Enforcement', 'Anti-Abuse', 'Reporter Protection', 'Emergency Channel'],
      title: 'Reporting Center',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 9. AI Governance Policy (/ai-policy)
    // ============================================================
    {
      category: 'community',
      highlights: ['AI Fundamental Principles', 'Transparency', 'AI Labeling', 'Prohibited Uses', 'Human Oversight', 'Risk Assessment', 'Continuous Improvement'],
      path: '/ai-policy',
      sections: [
        {
          paragraphs: [
            'Artificial intelligence technology is profoundly transforming how information is produced and disseminated. GoodJob.Guide actively embraces technological progress while fully recognizing the challenges that AI technology poses to content governance and information authenticity.',
            'This AI Governance Policy is formulated in accordance with the Provisions on the Administration of Deep Synthesis Internet Information Services, the Interim Measures for the Management of Generative Artificial Intelligence Services, and other relevant regulations. It aims to establish a responsible AI usage and governance framework to protect user rights and the health of the community\'s information ecosystem.',
          ],
          title: 'Policy Background and Purpose',
        },
        {
          bullets: [
            'Supplementary Principle: AI outputs are supplementary information and reference suggestions; they do not directly serve as the basis for the Platform\'s final factual determinations or enforcement decisions. In all important decisions involving user rights and interests, AI judgments must be confirmed through human review.',
            'Transparency Principle: The Platform will proactively disclose the application scenarios, capability boundaries, and known limitations of AI technologies. Users have the right to understand the role AI plays in content recommendation, review, and other processes.',
            'Controllability Principle: All AI systems are deployed and operated under human oversight. In the event of anomalies or disputes, timely intervention, adjustment, or suspension of AI functions is possible.',
            'Fairness Principle: AI systems must not discriminate against users based on race, gender, religion, region, or other characteristics. We will continuously monitor and correct potential biases in AI systems.',
            'Security Principle: AI systems must pass security assessments and compliance reviews before going live, ensuring they do not pose risks to user privacy, data security, or community order.',
            'Conservative Principle: In high-risk scenarios (such as those involving reports, bans, infringement determinations, reputation disputes, etc.), AI systems adopt a conservative strategy by default — preferring to err on the side of under-enforcement rather than over-enforcement.',
          ],
          paragraphs: [
            'GoodJob.Guide adheres to the following fundamental principles in the use and governance of AI technology:',
          ],
          title: 'AI Fundamental Principles',
        },
        {
          bullets: [
            'The Platform will describe the application methods and scope of AI technology in content recommendation, review assistance, and other processes in appropriate locations.',
            'When an AI system\'s judgment may affect a user\'s content display or account status, the user will be informed that AI participated in the relevant decision-making process.',
            'The Platform will periodically publish reports on AI system usage, including key metrics such as the scale, accuracy rate, and false positive rate of AI-assisted reviews.',
            'The capability boundaries and known limitations of AI systems will be continuously updated and disclosed in this Policy.',
          ],
          paragraphs: [
            'GoodJob.Guide is committed to maintaining a high degree of transparency in AI applications:',
            'If you have questions about the involvement of AI systems in your specific case, you may request disclosure of relevant information through the "Appeals Mechanism."',
          ],
          title: 'Transparency Commitment',
        },
        {
          bullets: [
            'Content generated by AI tools (such as ChatGPT, Midjourney, etc.) or created with AI assistance, when identified by the Platform, will have an "AI-Generated" or "AI-Assisted" label added.',
            'Content created using deep synthesis technologies (including but not limited to AI face-swapping, voice cloning, AI-generated human images, etc.) must be proactively labeled by the publisher. Unlabeled deep synthesis content, once discovered, will be mandatorily labeled and may trigger further review.',
            'Users who discover that an AI content label is incorrect (e.g., non-AI content mistakenly labeled, or AI content not labeled) may submit a feedback request for correction.',
            'The accuracy of the labeling system will be continuously improved. We acknowledge that under current technological conditions, AI content identification may be subject to error, which is why we maintain a human review channel.',
          ],
          paragraphs: [
            'To ensure the transparency and credibility of community content, GoodJob.Guide implements an AI content labeling system:',
          ],
          title: 'AI Content Labeling',
        },
        {
          bullets: [
            'Using AI tools to mass-generate fake posts, comments, or user reviews to impersonate genuine user career sharing.',
            'Using deep synthesis technology to forge another person\'s identity, impersonate others to publish information, or create misleading content.',
            'Using AI tools to generate harassing, threatening, defamatory, or other content that violates the Community Rules.',
            'Using AI tools to automate evasion of the Platform\'s content review and security measures (such as automated rewriting of flagged non-compliant content).',
            'Using AI tools to conduct large-scale collection or analysis of Platform users\' personal information.',
            'Using AI tools to manipulate community engagement data (such as automated liking, bookmarking, commenting, etc.).',
            'Using AI to generate fake salary data, work experiences, interview accounts, or other content that could mislead others into making significant career decisions.',
          ],
          paragraphs: [
            'The following AI uses are strictly prohibited on GoodJob.Guide:',
            'Violations of the above prohibitions will be addressed in accordance with the Community Rules and Content Policy based on the nature and severity of the violation, including but not limited to content removal, account restrictions, and up to permanent banning.',
          ],
          title: 'Prohibited AI Uses',
        },
        {
          bullets: [
            'Content Review Assistance: AI screening results must be confirmed through human review before serving as the basis for enforcement actions. Fully relying on AI to make irreversible enforcement decisions such as deletion or banning is prohibited.',
            'Appeals Processing: User appeals must be handled by human reviewers and must not be automatically rejected by AI systems.',
            'Copyright Infringement Determination: AI may assist in identifying suspected infringing content, but the final determination of infringement must be made through human review or by a judicial authority.',
            'Account Penalty Decisions: Any decision that may result in account freeze or ban must be confirmed through human review.',
            'Anomaly Monitoring and Intervention: When an AI system\'s performance metrics show anomalies (such as a significant increase in false positive rates), the operations team may immediately suspend the relevant AI functions and switch to manual processing mode.',
          ],
          paragraphs: [
            'GoodJob.Guide ensures that human oversight and intervention capabilities are maintained in all important governance decision-making processes:',
          ],
          title: 'Human Oversight Mechanism',
        },
        {
          paragraphs: [
            'All AI features must pass a compliance and risk assessment before going live. The assessment covers: compliance with relevant laws and regulations, impact on user privacy and data security, potential risks to the content ecosystem and community order, and bias and discrimination risk assessment. Assessment results are documented for subsequent auditing.',
            'AI features already in production will undergo periodic re-assessment. If new risks or regulatory changes are identified, the relevant features will be promptly adjusted or taken offline.',
            'This AI Governance Policy will be continuously updated based on technological developments, changes in laws and regulations, and community feedback. Users will be notified of material updates via in-platform notifications. We welcome user feedback and suggestions on AI-related matters.',
          ],
          title: 'Risk Assessment and Continuous Improvement',
        },
      ],
      slug: 'ai-policy',
      summary: 'Articulates GoodJob.Guide\'s fundamental principles for AI technology use and governance, transparency commitments, content labeling system, prohibited uses, human oversight mechanisms, and risk assessment processes, ensuring the responsible application of AI technology.',
      tags: ['AI', 'Generative AI', 'Deep Synthesis', 'Content Labeling', 'Human Review', 'Transparency', 'Risk Assessment'],
      title: 'AI Governance Policy',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 10. Law Enforcement Assistance Principles (/law-enforcement)
    // ============================================================
    {
      category: 'copyright-law',
      highlights: ['Legal Basis', 'Legality Review', 'Minimum Disclosure', 'User Notification', 'Audit Trail', 'Cross-Border Requests', 'Emergency Exception'],
      path: '/law-enforcement',
      sections: [
        {
          paragraphs: [
            'GoodJob.Guide respects and complies with the laws and regulations of the People\'s Republic of China, and cooperates with law enforcement agencies and judicial authorities within the legal framework to support lawful investigations and evidence collection. At the same time, we are committed to protecting users\' legitimate rights and interests and the security of personal information.',
            'These Law Enforcement Assistance Principles aim to establish a transparent and standardized mechanism for handling law enforcement requests, ensuring that every data disclosure has a legal basis, follows the principle of minimum necessity, and is supported by complete audit records.',
            'These Principles apply to information disclosure requests from government agencies, law enforcement departments, judicial authorities, and other bodies lawfully authorized to request data.',
          ],
          title: 'General Provisions',
        },
        {
          bullets: [
            'Legal Basis Requirement: We only process law enforcement assistance requests that are based on explicit legal provisions (such as the Criminal Procedure Law, the Cybersecurity Law, the Personal Information Protection Law, etc.) or valid legal instruments (such as court orders, search warrants, evidence collection notices, etc.).',
            'Subject Qualification Review: The identity and qualifications of the requesting body are verified to confirm that it is an authority lawfully empowered to make data requests. Valid official documents, credentials, or other materials proving identity and authority are required.',
            'Scope Reasonableness Review: The scope of the requested data is assessed for proportionality to the investigative purpose. For requests that are overly broad or not relevant to the investigative purpose, we will request that the scope be narrowed or further justification be provided.',
            'Procedural Compliance Review: Confirmation that the submission and approval procedures of the request comply with legal requirements. Non-urgent requests should be submitted through formal written channels.',
          ],
          paragraphs: [
            'For every law enforcement assistance request received, GoodJob.Guide will conduct the following legality review:',
            'We will not accept data requests that lack a legal basis, where the requesting body does not possess the requisite legal authority, or where the scope of the request clearly exceeds what is reasonably necessary. For requests that raise questions, our legal team will conduct a professional assessment.',
          ],
          title: 'Legality Review',
        },
        {
          bullets: [
            'Only data that is directly relevant to and necessary for the purpose of the request is provided. Information outside the scope of the request is not proactively offered.',
            'Appropriate data de-identification measures are applied (to the extent permitted by law). For example, if the request pertains only to the content and posting time of a specific post, we will not additionally provide the publisher\'s complete personal profile.',
            'Data that has been lawfully deleted or anonymized is not provided (unless the law explicitly requires restoration or we have the technical capability to restore it and are legally required to do so).',
            'For data of varying sensitivity levels within the scope of the request, phased and tiered disclosure may be negotiated with the requesting party.',
          ],
          paragraphs: [
            'When responding to lawful law enforcement assistance requests, GoodJob.Guide strictly adheres to the principle of minimum disclosure:',
          ],
          title: 'Minimum Disclosure Principle',
        },
        {
          paragraphs: [
            'To the extent permitted by law, GoodJob.Guide will make reasonable efforts to notify users affected by a law enforcement request. The notification will include: the fact that a law enforcement agency has made a data request (to the extent disclosable under law), a general description of the types and scope of data involved, and legal remedies available to the user (such as retaining an attorney, applying for legal aid, etc.).',
            'However, we may be unable to notify or may delay notification to the user in the following circumstances: when laws or regulations explicitly prohibit notification (such as confidentiality requirements in criminal investigations); when the requesting party has issued a valid non-disclosure order (gag order); when notification could endanger personal safety or obstruct an ongoing investigation; or when notification could result in the destruction of evidence.',
            'Once the reason for the restriction is no longer applicable, we will provide supplementary notification within a reasonable period of time.',
          ],
          title: 'User Notification',
        },
        {
          bullets: [
            'Time and method of receipt of the request.',
            'Name, contact person, and contact information of the requesting agency.',
            'Legal provisions and legal instrument number on which the request is based.',
            'Scope and specific content of the data requested.',
            'Process and conclusions of the legality review.',
            'Scope and content of data actually provided.',
            'Processing personnel and approval personnel.',
            'Time and method of data provision.',
            'Whether the affected user was notified and the details of such notification.',
          ],
          paragraphs: [
            'A complete audit record is maintained for the handling of every law enforcement assistance request, including but not limited to:',
            'Audit records are managed by designated personnel and retained for no less than three years. Audit records are available for internal compliance checks and external legal audits.',
          ],
          title: 'Audit and Record Retention',
        },
        {
          paragraphs: [
            'For data requests from law enforcement agencies outside the territory of the People\'s Republic of China, GoodJob.Guide follows these processing principles:',
            'Cross-border law enforcement requests must be submitted through the official channels prescribed by the International Criminal Judicial Assistance Law of the People\'s Republic of China (such as international judicial assistance treaties or diplomatic channels). We do not directly respond to data requests submitted by overseas law enforcement agencies through unofficial channels.',
            'When processing cross-border law enforcement requests, we will strictly comply with Article 41 of the Personal Information Protection Law regarding the provision of personal information to overseas parties, as well as the relevant requirements of the Data Security Law regarding data cross-border transfers. Any action that may involve providing personal information to overseas parties will undergo a compliance assessment by our legal team.',
          ],
          title: 'Cross-Border Law Enforcement Requests',
        },
        {
          paragraphs: [
            'In the following emergency situations, GoodJob.Guide may provide limited data assistance based on urgent requests from law enforcement agencies before formal legal instruments are obtained: imminent threats to personal safety; urgent need for the protection of minors; or threats of terrorism or other major public safety concerns.',
            'Conditions for the application of emergency exceptions include: the request must come from a law enforcement agency with competent jurisdiction; the requesting party must provide a written description of the specific facts and time-critical nature of the emergency situation; and the data provided must be limited to the minimum scope necessary to address the emergency.',
            'After providing data assistance under the emergency exception, we will require the law enforcement agency to submit formal legal instruments within a reasonable time (typically not exceeding 72 hours). If formal instruments are not submitted, we reserve the right to conduct an internal audit and legal assessment of the data provision.',
            'Detailed audit records will be maintained for all emergency exception cases, including the basis for the assessment of urgency.',
          ],
          title: 'Emergency Exception',
        },
        {
          paragraphs: [
            'If you have questions about the handling of law enforcement assistance, or believe that your rights have been infringed by the handling of a law enforcement request, please contact: contact@goodjob.guide. We will take every user\'s concern seriously and provide assistance and explanations to the extent permitted by law.',
          ],
          title: 'Contact Information',
        },
      ],
      slug: 'law-enforcement',
      summary: 'Publishes GoodJob.Guide\'s legality review standards, minimum disclosure principles, user notification mechanisms, audit record retention requirements, cross-border request handling procedures, and emergency exception conditions for processing law enforcement assistance requests.',
      tags: ['Law Enforcement Assistance', 'Government Requests', 'Audit Trail', 'Minimum Disclosure', 'User Notification', 'Cross-Border Requests', 'Data Security Law'],
      title: 'Law Enforcement Assistance Principles',
      updatedAt: '2026-03-13',
    },

    // ============================================================
    // 11. Anonymous Posting Policy (/anonymous-policy)
    // ============================================================
    {
      category: 'community',
      highlights: ['Anonymous Identity', 'Privacy Protection', 'Locally Generated', 'Content Management', 'Community Rules', 'Security', 'Usage Limits', 'Workplace Sharing'],
      path: '/anonymous-policy',
      sections: [
        {
          paragraphs: [
            'GoodJob.Guide offers an anonymous posting feature that lets you share workplace experiences and insights without revealing your real identity.',
            'We understand that many workplace topics — such as compensation, management practices, and work environments — are things people care about but may not feel comfortable discussing openly. Anonymous posting exists precisely for this reason: it lets you speak your mind freely without worrying about being identified by colleagues or employers.',
            'This page explains how anonymous posting works and what you should know before using it.',
          ],
          title: 'What Is Anonymous Posting',
        },
        {
          paragraphs: [
            'When you choose to post anonymously, the system generates a unique anonymous identity on your device (browser). This identity includes a random anonymous nickname and avatar that are completely unrelated to your real account information.',
            'On the same device, your anonymous identity stays the same. This means you can easily find and manage your own anonymous content. However, if you switch to a different device or browser, the system will generate an entirely new anonymous identity — the two are not connected in any way.',
            'In short: one device corresponds to one anonymous identity, and different devices are completely independent of each other.',
          ],
          title: 'How Anonymous Identities Are Generated',
        },
        {
          paragraphs: [
            'When you publish an anonymous post or comment, other users can only see very limited information: a system-generated anonymous nickname (e.g., "Anonymous User #A7B3"), a randomly assigned anonymous avatar, and the content and timestamp of the post or comment.',
            'The following information is completely invisible to other users:',
          ],
          bullets: [
            'Your real username, display name, and avatar.',
            'Your profile information and posting history.',
            'Your follow relationships and interaction records.',
            'Any information that could be linked back to your real account.',
          ],
          title: 'What Others Can See on Anonymous Posts',
        },
        {
          paragraphs: [
            'You have full control over your anonymous content. You can delete your own anonymous posts and comments at any time, just as you would manage regular content.',
            'Community moderators can take action on anonymous content that violates community rules, including removing or hiding posts. However, moderators cannot see the real identity behind an anonymous post — they only see the anonymous nickname and avatar, just like everyone else.',
          ],
          title: 'Managing Anonymous Posts',
        },
        {
          paragraphs: [
            'The anonymous feature is designed to protect you from being identified by other users and moderators. In everyday use, your identity information is strictly protected.',
            'However, anonymity does not mean absolute untraceability. If anonymous content involves serious violations of laws and regulations (such as suspected criminal activity or serious infringement) or severe violations of platform rules, the platform reserves the ability to take action in accordance with the law. Such situations are extremely rare and require a rigorous internal review process.',
            'This mechanism exists to maintain the safety and health of the community, not to undermine anonymous protection. The vast majority of users who use the anonymous feature normally will never be affected.',
          ],
          title: 'Anonymity Does Not Mean Untraceability',
        },
        {
          paragraphs: [
            'To maintain community quality and a healthy discussion environment, anonymous posting is subject to the following restrictions:',
          ],
          bullets: [
            'Board support: Not all boards allow anonymous posting. Please check the settings of each individual board.',
            'Rate limits: To prevent abuse, there are rate limits on anonymous posting.',
            'Content review: Anonymous posts must comply with our Community Rules (/community-rules) and Content Policy (/content-policy). Violating content will be handled accordingly.',
            'Code of conduct: Being anonymous does not mean anything goes — you must not post illegal content, engage in personal attacks, harass others, or spread false information.',
          ],
          title: 'Restrictions on Anonymous Posting',
        },
        {
          paragraphs: [
            'The workplace is one of the most important aspects of everyone\'s life, yet many genuine workplace experiences go unshared due to various concerns.',
            'We provide the anonymous posting feature to create a space where people can communicate honestly — whether it\'s sharing onboarding experiences, discussing industry salaries, calling out unreasonable management practices, or providing references for job seekers. These authentic voices are valuable to the entire workplace ecosystem.',
            'Anonymous posting is not about encouraging irresponsible speech. It\'s about removing the fear that comes with telling the truth.',
          ],
          title: 'Why We Offer Anonymous Posting',
        },
        {
          paragraphs: [
            'Your anonymous identity is generated and stored locally on your device and is never uploaded to our servers. This means:',
          ],
          bullets: [
            'Each device (each browser) has its own independent anonymous identity.',
            'Anonymous identities on different devices are not connected in any way.',
            'If you clear your browser data, your anonymous identity will be reset and the system will generate a new one.',
            'If you use the anonymous feature on multiple devices, please note that each device\'s anonymous identity is independent, and anonymous content published on different devices cannot be linked together.',
          ],
          title: 'Security of Your Anonymous Identity',
        },
      ],
      slug: 'anonymous-policy',
      summary: 'Learn how GoodJob.Guide\'s anonymous posting feature works: how anonymous identities are generated, what other users can see, how to manage anonymous content, and why we offer this feature.',
      tags: ['Anonymous Posting', 'Privacy Protection', 'Anonymous Identity', 'Locally Generated', 'Workplace Sharing', 'Community Safety'],
      title: 'Anonymous Posting Policy',
      updatedAt: '2026-03-15',
    },
  ],
  entryCards: [
    {
      description: 'Privacy policy, data processing disclosures, and data subject rights portal.',
      icon: 'fa-solid fa-shield-halved',
      links: [
        { path: '/privacy', title: 'Privacy Policy' },
        { path: '/data-rights', title: 'Data Rights Center' },
        { path: '/terms', title: 'Terms of Service' },
      ],
      title: 'Privacy & Data',
    },
    {
      description: 'Community rules, content policy, anonymous posting, and AI content governance standards.',
      icon: 'fa-solid fa-scale-balanced',
      links: [
        { path: '/community-rules', title: 'Community Rules' },
        { path: '/content-policy', title: 'Content Policy' },
        { path: '/anonymous-policy', title: 'Anonymous Posting Policy' },
        { path: '/ai-policy', title: 'AI Governance Policy' },
      ],
      title: 'Community & Content',
    },
    {
      description: 'Reporting, appeals, review, and remedy processes.',
      icon: 'fa-solid fa-life-ring',
      links: [
        { path: '/reporting', title: 'Reporting Center' },
        { path: '/appeals', title: 'Appeals Mechanism' },
      ],
      title: 'Reporting & Appeals',
    },
    {
      description: 'Copyright complaint/counter-notification and law enforcement request handling principles.',
      icon: 'fa-solid fa-gavel',
      links: [
        { path: '/copyright', title: 'Copyright Policy' },
        { path: '/law-enforcement', title: 'Law Enforcement Assistance Principles' },
      ],
      title: 'Copyright & Law Enforcement',
    },
  ],
  ui: {
    backToCommunity: 'Back to Community',
    copyrightText: 'All rights reserved.',
    effectiveDatePrefix: 'Effective Date: ',
    headerSubtitle: 'Policies & Terms',
    heroDescription: 'When you use GoodJob.Guide\'s services, you entrust us with your personal information. We are committed to safeguarding your information, keeping you informed about our data practices, and maintaining transparency in community content governance.',
    heroPrefix: 'Welcome to',
    heroSuffix: 'Policy Center',
    relatedPolicies: 'Related Policies',
    sidebarTitle: 'On This Page',
    siteTitle: 'GoodJob.Guide Policies & Terms',
    tabs: [
      { label: 'Overview', path: '/' },
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Community Rules', path: '/community-rules' },
      { label: 'Anonymous Posting', path: '/anonymous-policy' },
    ],
    themeToggleTitle: 'Toggle Theme',
  },
}
