import { Link } from "react-router-dom";
import { LegalPage } from "@/components/LegalPage";

const Privacy = () => (
  <LegalPage
    title="Privacy Policy"
    updated="8 December 2026"
    intro="Ummverse, The Book Affair, is owned and operated by Ummverse Ventures in Nigeria. Ummverse Ventures is the data controller responsible for your personal data. This notice explains what we collect, why we use it, your choices and your rights under the Nigeria Data Protection Act 2023 (NDPA) and the General Application and Implementation Directive 2025 (GAID)."
    sections={[
      { heading: "Contact and complaints", body: <>
        <p>Contact Ummverse Ventures at <a href="mailto:ummatanko@gmail.com">ummatanko@gmail.com</a> or use our <Link to="/privacy-request">privacy request and grievance form</Link>. Our place of business is Nigeria.</p>
        <p>You may complain directly to the <a href="https://ndpc.gov.ng/" target="_blank" rel="noreferrer">Nigeria Data Protection Commission (NDPC)</a>. You do not need to contact us first.</p>
      </> },
      { heading: "What we collect", body: <ul>
        <li><strong>Account information:</strong> your full name, email address and authentication records. Your password is handled by our authentication service and is not visible to us in plain text.</li>
        <li><strong>Reading activity:</strong> quiz answers and results, saved books, reviews you write and signed-in book views.</li>
        <li><strong>Trial usage:</strong> how many of your 2 free quiz trials you have used, stored against your account.</li>
        <li><strong>Subscription details:</strong> plan, payment status, renewal date and payment references from Flutterwave. We never see or store your full card details.</li>
        <li><strong>Privacy correspondence:</strong> your contact details, request, supporting details and our response when you ask us to exercise a privacy right or address a grievance.</li>
        <li><strong>Technical information:</strong> service providers may receive your IP address, browser, device, pages visited and performance information when providing hosting, security, fonts, covers or consented analytics.</li>
      </ul> },
      { heading: "How we use your data and our lawful bases", body: <ul>
        <li><strong>To perform our contract with you:</strong> create and protect your account, save your reading choices, provide quiz recommendations, enforce account trials, provide paid features, manage subscriptions and respond to your requests.</li>
        <li><strong>For our legitimate interests, where your rights do not override them:</strong> keep the service secure, prevent abuse, understand aggregate catalogue use, fix errors and improve book discovery.</li>
        <li><strong>With your consent:</strong> load non-essential Vercel Analytics and Speed Insights. You can refuse or withdraw this consent without losing access to the service.</li>
        <li><strong>To meet legal obligations:</strong> retain limited transaction and grievance records where needed for tax, accounting, regulatory or legal-claim purposes.</li>
      </ul> },
      { heading: "Recommendations and automated decisions", body: <p>Quiz recommendations match the feelings, tropes and heat level you select with catalogue tags. They do not make legal or similarly significant decisions about you. You may question or object to this processing through the privacy request form.</p> },
      { heading: "Who receives your data", body: <ul>
        <li><strong>Lovable Cloud:</strong> hosting, authentication, database and server functions.</li>
        <li><strong>Flutterwave:</strong> payments and subscription management.</li>
        <li><strong>Vercel:</strong> website hosting, plus Analytics and Speed Insights only after you accept them.</li>
        <li><strong>Lovable visitor analytics:</strong> cookieless audience and performance measurement on Lovable-hosted pages.</li>
        <li><strong>Google Fonts and Open Library:</strong> fonts and book covers. Their servers receive the technical request needed to deliver those files, including your IP address.</li>
        <li><strong>Professional advisers, authorities or courts:</strong> only where reasonably necessary for legal duties, claims, safety or enforcement.</li>
      </ul> },
      { heading: "Analytics and similar tools", body: <>
        <p>Vercel Analytics and Speed Insights stay off until you select Accept analytics. Select Reject analytics to use the site without them. Your choice is stored in your browser so we can remember it. Use Privacy choices in the footer to change or withdraw it.</p>
        <p>Lovable's built-in visitor analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. It records pages visited, referral source, country, browser, operating system, device type, visit duration, page speed, errors, and button or link clicks. Detailed data is kept for 90 days and daily summaries for one year. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable's privacy policy</a> explains its processing.</p>
      </> },
      { heading: "Browser storage", body: <p>We use necessary local or session storage for your sign-in session, safe return page, quiz progress, recommendation cache, free-trial counter and analytics choice. We do not use invasive fingerprinting or shared-IP blocking. You can clear browser storage through your browser, although this may sign you out or remove unsaved quiz progress.</p> },
      { heading: "International processing", body: <p>Our service providers may process data outside Nigeria. Where required, we rely on an NDPC adequacy decision or another lawful transfer basis and use appropriate contractual or other safeguards. You may contact us for information about the safeguard relevant to your data.</p> },
      { heading: "How long we keep data", body: <ul>
        <li>Account and reading data is kept while your account is active, until you delete the relevant item or until you close your account.</li>
        <li>Account deletion removes your profile, saved books, quiz history, reviews and signed-in reading activity. Limited payment, subscription, request and grievance records may be retained only for as long as reasonably needed for tax, accounting, fraud prevention, legal claims or regulatory duties, after which they should be deleted or irreversibly de-identified.</li>
        <li>Privacy requests are kept while we handle them and afterwards only as needed to demonstrate our response or establish, exercise or defend legal claims.</li>
        <li>Once a record is no longer necessary, it will no longer be available in response to an access request. Backup copies may take a limited additional period to expire under the provider's backup cycle.</li>
      </ul> },
      { heading: "Your rights", body: <>
        <p>Subject to the NDPA, you may ask us to confirm whether we process your data, access and receive a copy, correct inaccurate data, erase data, restrict or object to processing, and receive your data in a structured, commonly used and machine-readable format. Where we rely on consent, you may withdraw it at any time. Withdrawal does not affect earlier lawful processing.</p>
        <p>Signed-in readers can <Link to="/dashboard">download their data, correct their name or delete their account</Link>. Anyone can use the <Link to="/privacy-request">privacy request and grievance form</Link>. We may need proportionate proof of identity before disclosing or changing data. We will respond without unreasonable delay.</p>
      </> },
      { heading: "Security", body: <p>We use access controls, authenticated server checks and row-level security to limit personal data to the relevant reader and authorised administrators. No online service is risk-free. We maintain procedures to assess breaches, notify the NDPC within 72 hours where required and notify affected people when legally required.</p> },
      { heading: "Children", body: <p>Ummverse accounts and paid memberships are not directed at children. We do not knowingly collect a child's personal data without the required parent or guardian involvement and appropriate age-assurance measures. Contact us if you believe a child has provided data without the required consent.</p> },
      { heading: "Data sharing and marketing", body: <p><strong>Ummverse Ventures does not sell, rent or trade your personal data.</strong> We do not currently use your account data for direct marketing. If we introduce marketing that requires consent, we will ask separately and provide an easy way to object or withdraw.</p> },
      { heading: "Changes to this notice", body: <p>We will update this page when our data practices or legal duties change. Material changes will be dated and, where appropriate, communicated through the service or by email.</p> },
    ]}
  />
);
export default Privacy;
