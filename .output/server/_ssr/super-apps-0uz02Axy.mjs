import { Gt as Building2, J as Leaf, Yt as Banknote, _ as ShoppingCart, h as Store, it as GraduationCap, n as Wrench, nt as HardHat, qt as Boxes, yt as FilePenLine } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/super-apps-0uz02Axy.js
var SUPER_APPS = [
	{
		slug: "projects",
		name: "ETCONX Projects",
		tagline: "Enterprise Project Management System",
		icon: Building2,
		accent: "from-amber-500/20 to-orange-500/10",
		modules: [
			"Portfolio Management",
			"Program Management",
			"Project Scheduling",
			"Critical Path Analysis",
			"Resource Planning",
			"Cost Control",
			"Earned Value Management",
			"Risk Management",
			"Issue Tracking",
			"RFI Management",
			"Change Orders",
			"Daily Logs",
			"Meeting Management",
			"Document Control",
			"Quality Assurance",
			"Safety Tracking",
			"Project Dashboard",
			"Executive Reporting"
		],
		aiFunctions: [
			"Delay Prediction",
			"Cost Overrun Prediction",
			"Resource Optimization",
			"Risk Detection",
			"Automated Reporting"
		]
	},
	{
		slug: "bim",
		name: "ETCONX BIM",
		tagline: "Digital Twin & BIM Collaboration Platform",
		icon: Boxes,
		accent: "from-sky-500/20 to-cyan-500/10",
		modules: [
			"3D BIM Viewer",
			"4D Construction Sequencing",
			"5D Cost Modeling",
			"Clash Detection",
			"Model Coordination",
			"Common Data Environment",
			"Reality Capture",
			"Drone Integration",
			"GIS Integration",
			"IFC Compatibility",
			"Digital Twin Management",
			"Asset Information Models"
		],
		aiFunctions: [
			"Automated Clash Resolution",
			"Design Validation",
			"Sustainability Optimization",
			"BIM Compliance Checking"
		]
	},
	{
		slug: "procurement",
		name: "ETCONX Procurement",
		tagline: "Enterprise Procurement Platform",
		icon: ShoppingCart,
		accent: "from-emerald-500/20 to-green-500/10",
		modules: [
			"Supplier Registration",
			"RFQ Creation",
			"Tender Management",
			"Vendor Evaluation",
			"Supplier Scoring",
			"Purchase Orders",
			"Material Tracking",
			"Logistics Monitoring",
			"Inventory Management",
			"Contract Procurement",
			"Supplier Performance Analytics"
		],
		aiFunctions: [
			"Supplier Risk Assessment",
			"Procurement Forecasting",
			"Price Benchmarking",
			"Fraud Detection"
		]
	},
	{
		slug: "contracts",
		name: "ETCONX Contracts",
		tagline: "Construction Contract Lifecycle Management",
		icon: FilePenLine,
		accent: "from-violet-500/20 to-purple-500/10",
		modules: [
			"Contract Authoring",
			"Clause Library",
			"Contract Negotiation",
			"Digital Signatures",
			"Compliance Monitoring",
			"Change Management",
			"Claims Management",
			"Arbitration Records",
			"Contract Repository",
			"Performance Monitoring"
		],
		aiFunctions: [
			"Clause Risk Detection",
			"Contract Compliance Monitoring",
			"Automated Contract Review"
		]
	},
	{
		slug: "site",
		name: "ETCONX Site",
		tagline: "Field Operations Platform",
		icon: HardHat,
		accent: "from-yellow-500/20 to-amber-500/10",
		modules: [
			"Site Diaries",
			"Daily Progress Reports",
			"Workforce Management",
			"Equipment Tracking",
			"Safety Inspections",
			"Incident Reporting",
			"Quality Inspections",
			"Punch Lists",
			"Mobile Offline Mode",
			"GPS Workforce Tracking"
		],
		aiFunctions: [
			"Productivity Analytics",
			"Safety Risk Alerts",
			"Site Progress Recognition"
		]
	},
	{
		slug: "assets",
		name: "ETCONX Assets",
		tagline: "Asset Lifecycle Management",
		icon: Wrench,
		accent: "from-rose-500/20 to-pink-500/10",
		modules: [
			"Asset Registry",
			"Asset Tagging",
			"Maintenance Scheduling",
			"Preventive Maintenance",
			"Asset Health Monitoring",
			"IoT Integration",
			"Work Orders",
			"Facility Management",
			"Lifecycle Cost Analysis"
		],
		aiFunctions: [
			"Predictive Maintenance",
			"Asset Failure Prediction",
			"Lifecycle Optimization"
		]
	},
	{
		slug: "finance",
		name: "ETCONX Finance",
		tagline: "Construction Financial Management Platform",
		icon: Banknote,
		accent: "from-lime-500/20 to-green-500/10",
		modules: [
			"Project Accounting",
			"Budget Management",
			"Cost Forecasting",
			"Cash Flow Management",
			"Invoice Processing",
			"Payment Certification",
			"Financial Reporting",
			"Multi-Currency Operations",
			"Tax Compliance",
			"ERP Integration"
		],
		aiFunctions: [
			"Cost Forecasting",
			"Financial Risk Analysis",
			"Budget Variance Detection"
		]
	},
	{
		slug: "esg",
		name: "ETCONX ESG",
		tagline: "Sustainability & Compliance Platform",
		icon: Leaf,
		accent: "from-teal-500/20 to-emerald-500/10",
		modules: [
			"Carbon Accounting",
			"ESG Reporting",
			"Environmental Monitoring",
			"Social Impact Assessment",
			"Governance Tracking",
			"Sustainability Dashboards",
			"Compliance Reporting",
			"Green Building Certification"
		],
		aiFunctions: [
			"Carbon Reduction Recommendations",
			"ESG Risk Assessment",
			"Sustainability Scoring"
		]
	},
	{
		slug: "academy",
		name: "ETCONX Academy",
		tagline: "Professional Learning Ecosystem",
		icon: GraduationCap,
		accent: "from-indigo-500/20 to-blue-500/10",
		modules: [
			"Learning Management System",
			"Professional Certification",
			"CPD Tracking",
			"Construction Courses",
			"BIM Courses",
			"AI Training",
			"Project Management Training",
			"Employer Learning Portals",
			"Skill Assessments"
		],
		aiFunctions: [
			"Personalized Learning Paths",
			"Skills Gap Analysis",
			"Career Recommendations"
		]
	},
	{
		slug: "marketplace",
		name: "ETCONX Marketplace",
		tagline: "Construction Commerce Platform",
		icon: Store,
		accent: "from-fuchsia-500/20 to-pink-500/10",
		modules: [
			"Product Catalog",
			"Equipment Rental",
			"Material Marketplace",
			"Contractor Marketplace",
			"Consultant Marketplace",
			"Labor Marketplace",
			"Service Marketplace",
			"Bidding Platform",
			"Escrow Payments",
			"Supplier Verification",
			"Logistics Integration"
		],
		aiFunctions: [
			"Smart Matching",
			"Dynamic Pricing",
			"Supplier Recommendations",
			"Fraud Detection"
		]
	}
];
function getSuperApp(slug) {
	return SUPER_APPS.find((a) => a.slug === slug);
}
//#endregion
export { getSuperApp as n, SUPER_APPS as t };
