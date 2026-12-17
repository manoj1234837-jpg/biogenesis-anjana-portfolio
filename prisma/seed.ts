import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const interests = [
  ["Embryology", "Exploring early development, cellular differentiation and the biological signals that shape living systems."],
  ["Genetic Engineering", "Interested in how genetic tools can help investigate and responsibly address biological challenges."],
  ["Molecular Biology", "Understanding life through molecular interactions, gene expression and cellular mechanisms."],
  ["Bioinformatics", "Connecting biological questions with computational approaches for organizing and interpreting data."],
  ["Marine Biotechnology", "Discovering the potential of marine organisms and ecosystems in biotechnology."],
  ["Microbiology", "Studying microorganisms, their diversity and their role in fermentation, health and the environment."],
  ["Industrial Biotechnology", "Exploring biological processes and their applications in sustainable industrial production."]
];
const projects = [
  { slug: "veyora-botanical-hydrating-gel", title: "VEYORA — Plant-based hydrating and antioxidant facial gel", category: "Plant Biotechnology", subtitle: "EBI project · Fifth semester · 2026–27", description: "Development of a polyherbal botanical facial gel using flaxseed mucilage as a natural polymeric gel base, with Manjistha (Rubia cordifolia) and Kuppaimeni (Acalypha indica) extracts, vanilla oil, and Geogard ECT.", objective: "Develop and physically evaluate a botanical facial gel using a natural flaxseed mucilage base.", methodology: "Mucilage extraction, herbal extraction, formulation, homogenization and physical evaluation.", observations: "Reported pH: 5.7. Reported spreadability: 3.64 g·cm/sec. Smooth consistency and easily washable.", findings: "A draft patent specification exists; no patent grant is claimed.", published: true, order: 1 },
  { slug: "microorganisms-in-ginger-wine", title: "Evaluation of microorganisms in ginger wine", category: "Food Biotechnology", description: "Investigation of microbial populations during ginger wine fermentation.", objective: "Evaluate microbial populations during fermentation and consider their relationship with product quality, safety and shelf-life.", methodology: "Microbial culturing, microbial isolation, microscopy and evaluation of microbial populations.", published: true, order: 2 },
  { slug: "honey-antimicrobial-physicochemical-analysis", title: "Antimicrobial and physico-chemical analysis of honey", category: "Microbiology", description: "Assessment of antimicrobial activity and physicochemical characteristics of honey.", objective: "Assess antimicrobial activity and examine selected physicochemical characteristics and quality indicators.", methodology: "Agar diffusion assay, plating assays, evaluation of bioactive properties and correlation with quality indicators.", published: true, order: 3 }
];
const achievements = [
  { title: "First Place", eventName: "Biotech Connecting Event", institution: "Shree Venkateshwara Hi-Tech Engineering College, Erode", category: "Award", order: 1 },
  { title: "Second Place", eventName: "Paper Presentation", institution: "Shree Venkateshwara Hi-Tech Engineering College, Erode", category: "Presentation", order: 2 },
  { title: "Third Place", eventName: "Project Expo 2026", institution: "MVJ College of Engineering, Bengaluru", category: "Project Expo", order: 3 },
  { title: "Participant", eventName: "Paper Presentation", institution: "Karpagam Academy of Higher Education", category: "Participation", order: 4 },
  { title: "Participant", eventName: "Advanced Biotechnology Workshop", institution: "Erode Sengunthar Engineering College", category: "Workshop", order: 5 }
];
async function main() {
  const summary = "I am Anjana T.H., a motivated B.Tech Biotechnology student at Erode Sengunthar Engineering College. My academic foundation includes Genetic Engineering, Bioinformatics, Molecular Biology and Marine Biotechnology. Through academic projects involving botanical formulation, fermentation, microbial evaluation and antimicrobial analysis, I have become interested in applying scientific knowledge to real-world challenges. I am seeking research, academic, laboratory and industrial biotechnology opportunities to strengthen my practical expertise and contribute to meaningful scientific innovation.";
  const existingProfile = await prisma.profile.findFirst();
  if (!existingProfile) await prisma.profile.create({ data: { summary } });
  for (const [order, [title, description]] of interests.entries()) {
    if (!(await prisma.researchInterest.findFirst({ where: { title } }))) await prisma.researchInterest.create({ data: { title, description, order } });
  }
  for (const project of projects) await prisma.project.upsert({ where: { slug: project.slug }, create: project, update: {} });
  for (const item of achievements) {
    if (!(await prisma.achievement.findFirst({ where: { eventName: item.eventName, institution: item.institution } }))) await prisma.achievement.create({ data: { ...item, published: true } });
  }
  const education = [
    { title: "B.Tech in Biotechnology", institution: "Erode Sengunthar Engineering College", location: "Erode, Tamil Nadu", period: "2024–2028", result: "CGPA 8.78/10.0 · up to fourth semester", order: 1 },
    { title: "Higher Secondary (XII)", institution: "GVHSS Thalikulam", location: "Kerala", period: "2020–2022", result: "88%", order: 2 },
    { title: "Secondary (X)", institution: "KNMVHSS Vadanapally", location: "Kerala", period: "2019–2020", result: "96%", order: 3 }
  ];
  for (const item of education) if (!(await prisma.education.findFirst({ where: { title: item.title } }))) await prisma.education.create({ data: item });
  const skillGroups: Record<string, string[]> = {
    "Laboratory skills": ["Culturing and Isolation", "Fermentation", "Formulation and Homogenization", "Extraction", "GLP and Laboratory Safety"],
    "Formulation and testing": ["Herbal Extraction", "Gel Formulation", "pH Evaluation", "Spreadability Evaluation", "Physico-Chemical Testing"],
    "Scientific interest areas": ["Genetic Engineering", "Molecular Biology", "Bioinformatics", "Microbiology", "Marine Biotechnology", "Embryology", "Industrial Biotechnology"],
    "Soft skills": ["Leadership", "Team Collaboration", "Problem Solving", "Communication", "Time Management"],
    "Languages": ["English — Professional", "Malayalam — Native"]
  };
  let order = 0;
  for (const [category, names] of Object.entries(skillGroups)) for (const name of names) {
    if (!(await prisma.skill.findFirst({ where: { name, category } }))) await prisma.skill.create({ data: { name, category, order: order++ } });
  }
  console.log("BIOGENESIS portfolio content seeded. No certificates, images or resume were fabricated.");
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
