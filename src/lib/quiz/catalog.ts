import { BACKEND_ENGINEER_MFG } from "@/lib/quiz/banks/backend-engineer-mfg";
import { BACKEND_ENGINEER_PART1 } from "@/lib/quiz/banks/backend-engineer-part1";
import { CEO_MFG } from "@/lib/quiz/banks/ceo-mfg";
import { CEO_PART1 } from "@/lib/quiz/banks/ceo-part1";
import { CTO_MFG } from "@/lib/quiz/banks/cto-mfg";
import { CTO_PART1 } from "@/lib/quiz/banks/cto-part1";
import { DEVOPS_ENGINEER_MFG } from "@/lib/quiz/banks/devops-engineer-mfg";
import { DEVOPS_ENGINEER_PART1 } from "@/lib/quiz/banks/devops-engineer-part1";
import { FRONTEND_ENGINEER_MFG } from "@/lib/quiz/banks/frontend-engineer-mfg";
import { FRONTEND_ENGINEER_PART1 } from "@/lib/quiz/banks/frontend-engineer-part1";
import { IT_MANAGER_MFG } from "@/lib/quiz/banks/it-manager-mfg";
import { IT_MANAGER_PART1 } from "@/lib/quiz/banks/it-manager-part1";
import { IT_OPERATIONS_MANAGER_MFG } from "@/lib/quiz/banks/it-operations-manager-mfg";
import { IT_OPERATIONS_MANAGER_PART1 } from "@/lib/quiz/banks/it-operations-manager-part1";
import { IT_PRODUCT_MANAGER_MFG } from "@/lib/quiz/banks/it-product-manager-mfg";
import { IT_PRODUCT_MANAGER_PART1 } from "@/lib/quiz/banks/it-product-manager-part1";
import { PROJECT_MANAGER_MFG } from "@/lib/quiz/banks/project-manager-mfg";
import { PROJECT_MANAGER_PART1 } from "@/lib/quiz/banks/project-manager-part1";
import { SOFTWARE_ENGINEER_MFG } from "@/lib/quiz/banks/software-engineer-mfg";
import { SOFTWARE_ENGINEER_PART1 } from "@/lib/quiz/banks/software-engineer-part1";
import { TESTER_ENGINEER_MFG } from "@/lib/quiz/banks/tester-engineer-mfg";
import { TESTER_ENGINEER_PART1 } from "@/lib/quiz/banks/tester-engineer-part1";
import { ENGINEERING_QUIZZES } from "@/lib/quiz/catalog-engineering";
import { LEADERSHIP_QUIZZES } from "@/lib/quiz/catalog-leadership";
import type {
  QuizAnswerFormat,
  QuizDefinition,
  QuizQuestion,
  QuizRole,
  QuizTheme,
} from "@/types/quiz";

export const QUIZ_ROLE_LABELS: Record<QuizRole, string> = {
  software_engineer: "Software Engineer",
  frontend_engineer: "Frontend Engineer",
  backend_engineer: "Backend Engineer",
  tester_engineer: "Tester Engineer",
  it_manager: "IT Manager",
  it_product_manager: "IT Product Manager",
  ceo: "CEO (Chief Executive Officer)",
  cto: "CTO (Chief Technology Officer)",
  it_operations_manager: "IT Operations Manager",
  project_manager: "Project Manager",
  devops_engineer: "DevOps Engineer",
};

export const QUIZ_THEME_LABELS: Record<QuizTheme, string> = {
  situational: "Situational",
  problem_solving: "Problem Solving",
  strategic_thinking: "Strategic Thinking",
  risk_assessment: "Risk Assessment",
  decision_making: "Decision Making",
  leadership: "Leadership",
  resource_allocation: "Resource Allocation",
  prioritization: "Prioritization",
  trade_off: "Trade-off",
  evaluation: "Evaluation",
};

export const QUIZ_FORMAT_LABELS: Record<QuizAnswerFormat, string> = {
  single_choice: "Single Choice",
  short_text: "Short Text",
  long_text: "Long Text",
  yes_no: "Yes / No",
};

const EXTRA_BANK_BY_ROLE: Partial<Record<QuizRole, QuizQuestion[]>> = {
  software_engineer: [...SOFTWARE_ENGINEER_PART1, ...SOFTWARE_ENGINEER_MFG],
  frontend_engineer: [...FRONTEND_ENGINEER_PART1, ...FRONTEND_ENGINEER_MFG],
  backend_engineer: [...BACKEND_ENGINEER_PART1, ...BACKEND_ENGINEER_MFG],
  tester_engineer: [...TESTER_ENGINEER_PART1, ...TESTER_ENGINEER_MFG],
  devops_engineer: [...DEVOPS_ENGINEER_PART1, ...DEVOPS_ENGINEER_MFG],
  it_manager: [...IT_MANAGER_PART1, ...IT_MANAGER_MFG],
  it_product_manager: [...IT_PRODUCT_MANAGER_PART1, ...IT_PRODUCT_MANAGER_MFG],
  ceo: [...CEO_PART1, ...CEO_MFG],
  cto: [...CTO_PART1, ...CTO_MFG],
  it_operations_manager: [
    ...IT_OPERATIONS_MANAGER_PART1,
    ...IT_OPERATIONS_MANAGER_MFG,
  ],
  project_manager: [...PROJECT_MANAGER_PART1, ...PROJECT_MANAGER_MFG],
};

export const QUIZ_CATALOG: QuizDefinition[] = [
  ...ENGINEERING_QUIZZES,
  ...LEADERSHIP_QUIZZES,
].map((quiz) => ({
  ...quiz,
  questions: [...quiz.questions, ...(EXTRA_BANK_BY_ROLE[quiz.role] ?? [])],
}));

export function getQuizById(quizId: string): QuizDefinition | undefined {
  return QUIZ_CATALOG.find((quiz) => quiz.id === quizId);
}
