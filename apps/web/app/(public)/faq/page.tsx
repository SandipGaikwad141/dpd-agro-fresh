import Link from "next/link";
import { HelpCircle, ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Are you a retail store or a wholesale supplier?",
    answer: "DPD Agro Enterprises is strictly a B2B (Business-to-Business) wholesale, import-export, and bulk supply business. We do not sell directly to individual consumers or in retail quantities.",
  },
  {
    question: "How do I get a price quotation?",
    answer: "Because agricultural prices fluctuate daily based on market conditions and volume, we do not list fixed prices on the website. Instead, you can browse our catalogue and send us an enquiry for the items you need. Our sales team will review your quantities and send you a customized quotation.",
  },
  {
    question: "What is the Minimum Order Quantity (MOQ)?",
    answer: "The MOQ varies depending on the specific product and its packaging. You can see the approximate MOQ listed on each product's detail page. For mixed orders or specific packaging requests, please contact our sales team.",
  },
  {
    question: "Which areas do you currently supply to?",
    answer: "We are headquartered in Pune, Maharashtra, and currently serve businesses across Maharashtra and Karnataka. We also facilitate large-scale import-export and supply to other established markets based on volume and logistics feasibility.",
  },
  {
    question: "How does delivery and logistics work?",
    answer: "Once a quotation is accepted and an order is confirmed, we coordinate the logistics. We can either arrange for transport to your destination or coordinate with your preferred transport providers, depending on the agreed terms.",
  },
  {
    question: "What packaging options are available?",
    answer: "Packaging depends on the product. We typically supply in standard bulk cartons, crates, or bags (e.g., 5kg, 10kg, or 20kg). If you have specific packaging requirements, please mention them in your enquiry.",
  }
];

export default function FAQPage() {
  return (
    <div className="bg-warm-white min-h-screen py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-forest-50 text-forest-600 mb-6">
            <HelpCircle className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-forest-700 mb-4">Frequently Asked Questions</h1>
          <p className="text-lg text-neutral-600">
            Everything you need to know about sourcing wholesale produce from DPD Agro Enterprises.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details 
              key={index} 
              className="group rounded-xl border border-neutral-200 bg-white p-6 shadow-sm [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer items-center justify-between text-lg font-semibold text-neutral-900">
                {faq.question}
                <span className="ml-6 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-50 group-open:bg-forest-50 text-neutral-500 group-open:text-forest-600 transition-transform duration-300 group-open:-rotate-180">
                  <ChevronDown className="h-5 w-5" />
                </span>
              </summary>
              <p className="mt-4 text-neutral-600 leading-relaxed pr-10">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-16 text-center bg-forest-50 rounded-2xl p-8 border border-forest-100">
          <h2 className="text-2xl font-bold text-forest-800 mb-2">Still have questions?</h2>
          <p className="text-forest-600 mb-6">Can't find the answer you're looking for? Please chat with our friendly team.</p>
          <Link 
            href="/contact" 
            className="inline-block rounded-full bg-forest-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-forest-700"
          >
            Contact Us
          </Link>
        </div>

      </div>
    </div>
  );
}