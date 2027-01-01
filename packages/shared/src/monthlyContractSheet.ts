import type { TextRun } from "./contractSheet";
import { formatCnpj, formatCpf } from "./documents";
import { formatBRL } from "./money";
import { ELETRORENT_WHATSAPP_DISPLAY, formatPhone } from "./phone";
import { contractNumber, formatDateBR, monthlyContractBillingPeriods, weeklyPaymentText } from "./text";

export type MonthlyLessorInfo = {
  legalName: string;
  tradeName: string;
  cnpj: string;
  address: string;
  city: string;
  phone: string;
  email?: string | null;
  representativeName?: string | null;
  representativeCpf?: string | null;
  authorizedMunicipalities?: string | null;
  insuranceProvider?: string | null;
  insurancePolicy?: string | null;
  insuranceValidity?: string | null;
  insuranceCoverage?: string | null;
  insuranceExclusions?: string | null;
  insuranceDeductible?: string | null;
  insuranceClaimInstructions?: string | null;
};

export type MonthlyVehicleInfo = {
  code: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate: string | null;
  chassis: string | null;
  assetValueCents: number;
  maxWeightKg: number;
};

export type MonthlyPlanSnapshot = {
  name: string;
  billingCycle: "WEEKLY" | "MONTHLY";
  priceCents: number;
  includedKm: number;
  extraKmCents: number;
  depositCents: number;
  batteriesCount: number;
  minMonths: number;
  earlyTerminationFeePct: number;
  includedItems: string;
  dueDay: number | null;
};

export type MonthlyContractSheetData = {
  number: number;
  lessor: MonthlyLessorInfo;
  lesseeName: string;
  lesseeCpf: string;
  lesseeRg?: string | null;
  lesseeBirthDate?: string | null;
  lesseePhone: string;
  lesseeEmail?: string | null;
  lesseeAddress: string | null;
  startDate: string;
  expectedEndDate: string;
  /** Dia de criação do contrato em America/Sao_Paulo. */
  generatedDate: string;
  startTime?: string | null;
  vehicles: MonthlyVehicleInfo[];
  plan: MonthlyPlanSnapshot;
  totalCents: number;
  signatureDate?: string | null;
};

export type MonthlyContractSection = {
  number: number;
  title: string;
  clauses: TextRun[][];
};

export type MonthlySummaryRow = {
  label: string;
  value: string;
};

export type MonthlyAnnexItem = {
  item: string;
  pickup: string;
  returnState: string;
};

export type MonthlyContractAnnex = {
  title: string;
  contractRef: string;
  scooterSerial: string;
  pickupDate: string;
  specsLine: string;
  items: MonthlyAnnexItem[];
  preExistingDamage: string;
  returnDamage: string;
  photoRecord: string;
  referenceValuesLine: string;
  guidelinesLine: string;
  footerNote: string;
  stageLine: string;
};

export type MonthlyContractBuilt = {
  title: string;
  subtitle: string;
  contractCode: string;
  lessorLabel: string;
  periodsCount: number;
  cycleUnit: string;
  cyclePlural: string;
  firstPaymentCents: number;
  hasDeliveryBox: boolean;
  totalAssetValueCents: number;
  summary: {
    lessorLine: string;
    lesseeLine: string;
    scooterLine: string;
    periodLine: string;
    planName: string;
    planRows: MonthlySummaryRow[];
    planFootnote: string;
    paymentLine: string;
    insuranceLine: string;
    areaLine: string;
    contactLine: string;
  };
  introParagraph: string;
  sections: MonthlyContractSection[];
  placeAndDate: string;
  annexI: MonthlyContractAnnex;
};

function numberInWordsPt(n: number): string {
  const words: Record<number, string> = {
    1: "um",
    2: "dois",
    3: "três",
    4: "quatro",
    5: "cinco",
    6: "seis",
    7: "sete",
    8: "oito",
    9: "nove",
    10: "dez",
    11: "onze",
    12: "doze",
  };
  return words[n] ?? String(n);
}

export function planIncludesDeliveryBox(plan: Pick<MonthlyPlanSnapshot, "name" | "includedItems">): boolean {
  const combined = `${plan.name} ${plan.includedItems}`
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  if (/sem\s+bau|bau\s+nao\s+incluso/.test(combined)) return false;
  return /\bbau\b/.test(combined) || /\bpro\b/.test(plan.name.toLowerCase());
}

function buildInsuranceLine(lessor: MonthlyLessorInfo): string {
  const parts: string[] = [];
  if (lessor.insuranceProvider?.trim()) parts.push(`Prestador/seguradora: ${lessor.insuranceProvider.trim()}`);
  if (lessor.insurancePolicy?.trim()) parts.push(`Instrumento/apólice: ${lessor.insurancePolicy.trim()}`);
  if (lessor.insuranceValidity?.trim()) parts.push(`Vigência: ${lessor.insuranceValidity.trim()}`);
  if (lessor.insuranceCoverage?.trim()) parts.push(`Cobertura: ${lessor.insuranceCoverage.trim()}`);
  if (lessor.insuranceExclusions?.trim()) parts.push(`Exclusões: ${lessor.insuranceExclusions.trim()}`);
  if (lessor.insuranceDeductible?.trim()) parts.push(`Franquia: ${lessor.insuranceDeductible.trim()}`);
  if (lessor.insuranceClaimInstructions?.trim()) parts.push(`Acionamento: ${lessor.insuranceClaimInstructions.trim()}`);
  if (parts.length === 0) {
    return "Contratada — condições entregues em anexo antes da assinatura.";
  }
  return `Contratada. ${parts.join("; ")}. Condições integrais entregues em anexo antes da assinatura.`;
}

function vehicleSerial(v: MonthlyVehicleInfo | undefined): string {
  if (!v) return "_______________";
  if (v.chassis?.trim()) return v.chassis.trim();
  if (v.code?.trim()) return v.code.trim();
  return "_______________";
}

function formatScooterDescription(vehicles: MonthlyVehicleInfo[]): string {
  if (vehicles.length === 0) {
    return "Scooter elétrica EMAP declarada, com limitador a 32 km/h. Confirmar enquadramento, dimensões e equipamentos no Anexo I antes da entrega.";
  }
  const items = vehicles.map((v) => {
    const name = [v.brand, v.model].filter(Boolean).join(" ").trim() || "Scooter elétrica";
    const color = v.color?.trim() ? `, cor ${v.color.trim()}` : "";
    const serial = v.chassis?.trim()
      ? `, série ${v.chassis.trim()} (cód. ${v.code})`
      : `, série/cód. ${v.code}`;
    const plate = v.plate?.trim() ? `, placa ${v.plate.trim()}` : "";
    return `${name}${color}${serial}${plate}`;
  });
  return `${items.join(" | ")}. EMAP declarado, com limitador a 32 km/h. Confirmar enquadramento, dimensões e equipamentos no Anexo I antes da entrega.`;
}

export function buildMonthlyContractSheet(data: MonthlyContractSheetData): MonthlyContractBuilt {
  const contractCode = contractNumber(data.number);
  const periodsCount = monthlyContractBillingPeriods(data.startDate, data.expectedEndDate, data.plan.billingCycle);
  const isWeekly = data.plan.billingCycle === "WEEKLY";
  const cycleUnit = isWeekly ? "semana" : "mês";
  const cyclePlural = isWeekly ? (periodsCount === 1 ? "semana" : "semanas") : periodsCount === 1 ? "mês" : "meses";
  const hasDeliveryBox = planIncludesDeliveryBox(data.plan);
  const firstPaymentCents = data.plan.priceCents + data.plan.depositCents;
  const totalAssetValueCents = data.vehicles.reduce((sum, v) => sum + (v.assetValueCents || 0), 0);
  const minMonths = data.plan.minMonths || 3;
  const feePct = data.plan.earlyTerminationFeePct ?? 20;

  const lessorLabel =
    data.lessor.legalName && data.lessor.tradeName && data.lessor.legalName !== data.lessor.tradeName
      ? `${data.lessor.legalName} (${data.lessor.tradeName})`
      : data.lessor.legalName || data.lessor.tradeName || "EletroRent";

  const lessorAddressFull = [data.lessor.address, data.lessor.city].filter(Boolean).join(" – ") || "Praia Grande/SP";
  const repParts = [
    data.lessor.representativeName?.trim(),
    data.lessor.representativeCpf?.trim() ? `CPF ${formatCpf(data.lessor.representativeCpf)}` : "",
  ].filter(Boolean);
  const repSuffix = repParts.length > 0 ? `, representada por ${repParts.join(", ")}` : "";
  const lessorLine = `${data.lessor.legalName || data.lessor.tradeName || "EletroRent"}, CPF/CNPJ ${data.lessor.cnpj ? formatCnpj(data.lessor.cnpj) : "não informado"}, endereço ${lessorAddressFull}${repSuffix}. Nome comercial: ${data.lessor.tradeName || "EletroRent"}.`;

  const lesseeParts: string[] = [
    data.lesseeName,
    `CPF ${formatCpf(data.lesseeCpf)}`,
    `RG ${data.lesseeRg?.trim() || "não informado"}`,
  ];
  if (data.lesseeBirthDate) {
    lesseeParts.push(`nascimento ${formatDateBR(data.lesseeBirthDate)}`);
  }
  lesseeParts.push(`endereço ${data.lesseeAddress || "não informado"}`);
  lesseeParts.push(`WhatsApp ${data.lesseePhone ? formatPhone(data.lesseePhone) : "não informado"}`);
  if (data.lesseeEmail?.trim()) {
    lesseeParts.push(`e-mail ${data.lesseeEmail.trim()}`);
  }
  const lesseeLine = `${lesseeParts.join(", ")}.`;

  const scooterLine = formatScooterDescription(data.vehicles);

  const startTimeLabel = data.startTime?.trim() && data.startTime !== "00:00" ? ` às ${data.startTime}` : "";
  const periodLine = `Início ${formatDateBR(data.startDate)}${startTimeLabel}, término mínimo ${formatDateBR(data.expectedEndDate)} (${minMonths} ${minMonths === 1 ? "mês-calendário" : "meses-calendário"}); retirada/devolução: ${lessorAddressFull}.`;

  const planRows: MonthlySummaryRow[] = [
    { label: isWeekly ? "Aluguel por 7 dias" : "Aluguel mensal", value: formatBRL(data.plan.priceCents) },
    { label: isWeekly ? "Franquia semanal" : "Franquia mensal", value: `${data.plan.includedKm} km` },
    { label: "Excedente por km", value: formatBRL(data.plan.extraKmCents) },
    { label: "Caução", value: formatBRL(data.plan.depositCents) },
    { label: "Baterias", value: String(data.plan.batteriesCount) },
    { label: "Baú para entregas", value: hasDeliveryBox ? "Incluso" : "Não incluso" },
    { label: "Primeiro pagamento¹", value: formatBRL(firstPaymentCents) },
  ];

  const includedBase = data.plan.includedItems?.trim()
    ? `Itens inclusos no plano: ${data.plan.includedItems.trim()}.`
    : "Todos os planos incluem carregador, rastreamento GPS, suporte de celular e manutenção preventiva.";
  const planFootnote = `¹ Soma da primeira ${isWeekly ? "semana" : "mensalidade"} e caução, sem incluir despesas eventuais. ${includedBase} A energia de recarga é paga pelo LOCATÁRIO.`;

  const dueDayText = isWeekly || !data.plan.dueDay ? "" : `dia de vencimento ${data.plan.dueDay}; `;
  const paymentStart = isWeekly
    ? weeklyPaymentText(data.generatedDate)
    : `${dueDayText}primeira cobrança ${formatDateBR(data.startDate)}`;
  const paymentLine = `PIX; ${paymentStart}; total-base do período mínimo ${formatBRL(data.totalCents)} (${periodsCount} ${cyclePlural}), conforme número efetivo de dias.`;

  const insuranceLine = buildInsuranceLine(data.lessor);

  const extraCities = data.lessor.authorizedMunicipalities?.trim();
  const areaLine = extraCities ? `Praia Grande/SP e ${extraCities}.` : "Praia Grande/SP.";

  const contactLine = `WhatsApp ${ELETRORENT_WHATSAPP_DISPLAY}.`;

  const introParagraph =
    "As partes celebram este contrato de locação de bem móvel, regido pelas cláusulas seguintes e pelos arts. 565 e seguintes do Código Civil, sem prejuízo das normas obrigatórias aplicáveis.";

  const sections: MonthlyContractSection[] = [
    {
      number: 1,
      title: "Objeto e vigência",
      clauses: [
        [
          {
            text: "O objeto é a locação da scooter elétrica, declarada equipamento de mobilidade individual autopropelido (EMAP), e seus acessórios descritos no Quadro Resumo e no Anexo I. A propriedade permanece com a LOCADORA. O uso destina-se a entregas lícitas, em plataformas ou por conta própria, dentro das regras de circulação aplicáveis.",
          },
        ],
        [
          {
            text: `O prazo mínimo é de ${minMonths} (${numberInWordsPt(minMonths)}) meses-calendário, contado da retirada. Na devolução antecipada por conveniência do LOCATÁRIO, com aviso de 24 horas, incidirá multa de ${feePct}% sobre o aluguel-base proporcional aos dias que faltarem para concluir o prazo mínimo, limitada ao valor da caução contratada (${formatBRL(data.plan.depositCents)}), sem cobrança cumulativa do aluguel futuro. Não incide multa no exercício de direitos legais de desistência, por inadimplemento da LOCADORA ou nas demais hipóteses legais de rescisão sem ônus.`,
          },
        ],
        [
          {
            text: "Encerrado o prazo mínimo sem manifestação em contrário de qualquer das partes, o contrato será renovado automaticamente por períodos sucessivos de 30 (trinta) dias, mantidas as condições do plano contratado, sem nova fidelidade. Após o prazo mínimo, o LOCATÁRIO poderá devolver o equipamento a qualquer momento sem multa, mediante aviso prévio de 24 horas. A contratação de novo prazo mínimo exige aceite expresso das partes.",
          },
        ],
      ],
    },
    {
      number: 2,
      title: "Pagamento, franquia e quilometragem",
      clauses: [
        [
          {
            text: isWeekly
              ? "O aluguel é pago antecipadamente a cada sete dias contados da geração do contrato, com preço fixo durante o prazo mínimo. A caução e a primeira semanal são pagas na geração do contrato, antes da entrega. Se o último ciclo for incompleto, a cobrança será proporcional aos dias restantes. Cada cobrança discriminará aluguel, excedentes do ciclo encerrado e demais débitos comprovados."
              : "O aluguel é pago antecipadamente a cada ciclo mensal contado da retirada, com preço fixo durante o prazo mínimo. A caução e a primeira mensalidade são pagas antes da entrega. Se o último ciclo for incompleto, a cobrança será proporcional aos dias restantes. Cada cobrança discriminará aluguel, excedentes do ciclo encerrado e demais débitos comprovados.",
          },
        ],
        [
          {
            text: `A franquia de km é ${isWeekly ? "semanal" : "mensal"}, individual e não acumulável. O excedente é a diferença positiva entre km apurados e franquia, multiplicada pela tarifa contratada (${formatBRL(data.plan.extraKmCents)}/km). O LOCATÁRIO enviará foto do hodômetro no fechamento ${isWeekly ? "semanal" : "do ciclo"}, e as partes registrarão a leitura na retirada e devolução; o GPS poderá corroborar. Divergências serão verificadas antes da cobrança definitiva.`,
          },
        ],
        [
          {
            text: `Em ciclo final incompleto, aluguel e franquia são proporcionais aos dias de disponibilidade (${isWeekly ? "1/7" : "1/30"} por dia), inclusive na devolução antecipada. Valores pagos a maior serão devolvidos ou abatidos. A multa da cláusula 1, quando aplicável, é calculada à parte. A franquia de km não representa autonomia por carga.`,
          },
        ],
        [
          {
            text: "A troca de plano exige disponibilidade e aceite escrito, normalmente no próximo ciclo semanal, com eventual ajuste da caução. Não haverá reajuste unilateral durante o prazo mínimo nem cobrança retroativa.",
          },
        ],
      ],
    },
    {
      number: 3,
      title: "Caução",
      clauses: [
        [
          {
            text: "A caução garante aluguel vencido, excedentes, multa de rescisão aplicável, danos imputáveis ao LOCATÁRIO e outros débitos comprovados deste contrato. Não equivale ao aluguel nem substitui a proteção contratada; não há perda automática da garantia.",
          },
        ],
        [
          {
            text: "Após devolução e vistoria, a LOCADORA apresentará demonstrativo dos débitos e devolverá por PIX o saldo incontroverso em até cinco dias úteis. Apuração pendente justificada permite reter apenas parcela proporcional ao débito possível, com indicação do motivo, provas e prazo estimado; o remanescente será devolvido após a apuração.",
          },
        ],
      ],
    },
    {
      number: 4,
      title: "Entrega, segurança e utilização",
      clauses: [
        [
          {
            text: "A LOCADORA entregará o equipamento revisado e apto ao uso lícito, com itens do plano, orientações de recarga, segurança e trânsito. Antes da entrega, confirmará os requisitos da Resolução CONTRAN nº 996/2023, incluindo potência nominal até 1.000 W, velocidade máxima de fabricação até 32 km/h, largura até 70 cm, entre-eixos até 130 cm e equipamentos obrigatórios. O Anexo I registrará especificações, acessórios, fotos e estado. Caso o enquadramento como EMAP não seja comprovado, a entrega para circulação pública não será liberada.",
          },
        ],
        [
          {
            text: "O LOCATÁRIO deverá ter 18 anos ou mais, apresentar documento de identidade (RG), CPF e comprovante de residência e manter seus contatos atualizados. Para EMAP que satisfaça integralmente a regulamentação federal, não se exige CNH, emplacamento ou licenciamento. A LOCADORA verificará a conformidade da unidade e fornecerá comprovante de identificação e propriedade para eventual fiscalização.",
          },
        ],
        [
          {
            text: "Uso pessoal e intransferível. É vedado emprestar, sublocar, transportar passageiros, exceder a capacidade de carga, alterar o limitador de 32 km/h, controlador, motor, hodômetro, GPS ou componentes elétricos, usar baterias não aprovadas, realizar manobras perigosas, conduzir sob efeito de álcool ou outras substâncias que prejudiquem a condução, ou praticar ilícitos.",
          },
        ],
        [
          {
            text: "Em Praia Grande, o LOCATÁRIO observará a Lei nº 2.306/2025: utilizará ciclovias, ciclofaixas e ciclorrotas onde existentes; na ausência delas, seguirá pelo acostamento ou bordo direito da pista, no sentido regulamentado, somente em vias permitidas de até 40 km/h. Não circulará nas áreas de pedestres nem excederá os limites sinalizados. Usará capacete por exigência contratual, respeitará a sinalização e manterá a scooter travada em local seguro, preferencialmente garagem ou estacionamento protegido durante a noite.",
          },
        ],
      ],
    },
    {
      number: 5,
      title: "Baterias, recarga e manutenção",
      clauses: [
        [
          {
            text: "A energia para recarga é paga pelo LOCATÁRIO. Utilizará somente baterias e carregadores aprovados, conforme o manual, em local seco, ventilado e protegido. Não recarregará componentes molhados, superaquecidos, avariados ou com conexões improvisadas. É vedado abrir baterias, alterar conectores ou submeter a scooter a imersão ou corrente de água. As baterias e acessórios devem ser guardados com segurança.",
          },
        ],
        [
          {
            text: "A manutenção preventiva está inclusa. O LOCATÁRIO deverá conferir freios, pneus, iluminação e demais itens de segurança antes do uso, relatar falhas e comparecer a cada 30 dias para inspeção preventiva, ou antes se o fabricante ou condição do equipamento exigir. Desgaste natural e defeitos não imputáveis ao LOCATÁRIO serão custeados pela LOCADORA; mau uso será apurado com vistoria e orçamento idôneo.",
          },
        ],
        [
          {
            text: "Diante de falha de segurança, o LOCATÁRIO interromperá o uso e acionará o suporte. Reparos ou substituições exigem autorização da LOCADORA, salvo providências emergenciais necessárias à segurança. A LOCADORA oferecerá atendimento e, se disponível, scooter equivalente com nova vistoria. Sem substituição utilizável, reduzirá proporcionalmente o aluguel pela indisponibilidade não imputável ao LOCATÁRIO, preservado o direito de rescisão legal. A autonomia varia conforme carga e condições de uso.",
          },
        ],
      ],
    },
    {
      number: 6,
      title: "Acidentes, danos, furto, roubo e terceiros",
      clauses: [
        [
          {
            text: "Em acidente, priorizar a segurança e o socorro, comunicar a LOCADORA assim que seguro e preservar registros. Em furto, roubo ou sinistro que exija registro, comunicar prontamente a LOCADORA e autoridades; registrar boletim de ocorrência em até 24 horas e enviar cópia em até 48 horas, salvo impossibilidade justificada. Não se expor a risco para recuperar o bem. Observar as regras da proteção contratada.",
          },
        ],
        [
          {
            text: "O LOCATÁRIO responde por danos comprovadamente decorrentes de ação ou omissão culposa ou dolosa, uso indevido, descumprimento contratual e demais hipóteses legais. O furto, roubo, acidente, perda total ou extravio de bateria, chave ou acessório não implica indenização automática; apuram-se responsabilidade, nexo causal e cobertura contratada.",
          },
        ],
        [
          {
            text: "Danos serão apurados por vistoria, fotos e orçamento ou documento idôneo, sem cobrança por desgaste normal. Se houver perda total ou não recuperação, eventual indenização será demonstrada pelo valor de mercado contemporâneo, descontados salvados, recuperação e seguro recebido, quando aplicável, vedada duplicidade.",
          },
        ],
        [
          {
            text: "A LOCADORA disponibilizará a proteção indicada no Quadro Resumo e, antes da assinatura, entregará as condições: cobertura para entregas com EMAP, eventos cobertos, exclusões, franquia e acionamento. Franquia e valores não cobertos só serão repassados se previamente informados e imputáveis ao LOCATÁRIO conforme contrato e lei. Cada parte responde perante terceiros segundo sua responsabilidade legal, preservados os direitos das vítimas.",
          },
        ],
      ],
    },
    {
      number: 7,
      title: "Multas, infrações e despesas",
      clauses: [
        [
          {
            text: "O LOCATÁRIO arcará com multas e despesas decorrentes de infração sua durante a locação, quando legalmente aplicáveis, individualizadas e comprovadas. A LOCADORA encaminhará notificações para defesa e identificação do responsável, quando cabíveis. Não serão repassadas penalidades de irregularidades atribuíveis à LOCADORA.",
          },
        ],
        [
          {
            text: "Remoção, guincho ou depósito só poderão ser cobrados quando necessários, comprovados e imputáveis ao LOCATÁRIO. Em apreensão, colaborar com a liberação; a LOCADORA apresentará os documentos de propriedade que lhe competirem.",
          },
        ],
      ],
    },
    {
      number: 8,
      title: "Rastreamento e proteção de dados",
      clauses: [
        [
          {
            text: "O veículo possui GPS para segurança patrimonial, prevenção de fraudes, recuperação em caso de desaparecimento, gestão do contrato e conferência de quilometragem. A LOCADORA informará ao LOCATÁRIO o funcionamento do rastreamento antes da entrega; fica vedado desligar, remover ou adulterar os dispositivos instalados.",
          },
        ],
        [
          {
            text: "O tratamento de dados pessoais e de localização observará a Lei nº 13.709/2018 (LGPD), com acesso restrito a pessoas autorizadas, finalidade específica e retenção pelo tempo necessário ao contrato, à segurança e às obrigações legais. Poderá haver compartilhamento necessário com prestadores de rastreamento, autoridades competentes ou seguradora, quando cabível. O LOCATÁRIO poderá exercer seus direitos pelo canal indicado no Quadro Resumo. É vedado imobilizar remotamente veículo em movimento ou em situação de risco.",
          },
        ],
      ],
    },
    {
      number: 9,
      title: "Inadimplemento e rescisão",
      clauses: [
        [
          {
            text: "O atraso poderá gerar multa única de 2% sobre o débito vencido e juros simples de 1% ao mês, proporcionais aos dias de atraso, dentro dos limites legais. A LOCADORA notificará o LOCATÁRIO, indicando o débito e concedendo até 72 horas após o recebimento para regularização ou devolução acordada.",
          },
        ],
        [
          {
            text: "Persistindo o atraso ou havendo descumprimento grave, a parte prejudicada poderá rescindir e exigir a devolução e débitos comprovados. Se o encerramento ocorrer por infração contratual imputável ao LOCATÁRIO antes do prazo mínimo, poderá incidir a multa da cláusula 1, observados seus limites e exceções. A recuperação ocorrerá por entrega voluntária ou vias legais, sem constrangimento ou intervenção perigosa.",
          },
        ],
        [
          {
            text: "A LOCADORA não retomará imotivadamente a scooter antes do término, salvo acordo ou hipóteses legais, respeitando eventual reparação devida. Preservam-se os direitos legais de desistência, redução do aluguel, restituição e rescisão.",
          },
        ],
      ],
    },
    {
      number: 10,
      title: "Devolução e encerramento",
      clauses: [
        [
          {
            text: "A devolução será realizada no local e horário ajustados, com todos os itens descritos na vistoria e em condições compatíveis com o uso regular. As partes registrarão a data, quilometragem, estado do bem e acessórios no Anexo I ou em termo equivalente. A recusa injustificada de recebimento não poderá gerar cobrança de período adicional.",
          },
        ],
        [
          {
            text: "Na retenção indevida do bem após notificação de devolução, poderão ser cobrados valores proporcionais de ocupação e prejuízos comprovados, conforme a lei, até a restituição ou recuperação efetiva. O encerramento não impede a apuração de obrigações do período locado e o acerto da caução.",
          },
        ],
      ],
    },
    {
      number: 11,
      title: "Autonomia, comunicações e assinatura",
      clauses: [
        [
          {
            text: "A locação não constitui relação de emprego, intermediação de entregas ou parceria com iFood ou outras plataformas. O LOCATÁRIO escolhe horários e serviços e deve verificar se a modalidade de entrega admite EMAP. A LOCADORA não garante aprovação cadastral, pedidos, faturamento ou rendimento.",
          },
        ],
        [
          {
            text: "Notificações e confirmações serão realizadas pelos contatos indicados, com comprovação de envio e recebimento quando necessário. As partes aceitam a assinatura eletrônica avançada Gov.br e o arquivo digital íntegro como manifestação válida de vontade, nos termos do art. 10, § 2º, da MP nº 2.200-2/2001.",
          },
        ],
        [
          {
            text: "O foro será o legalmente competente. As partes receberão uma via integral do contrato e seus anexos.",
          },
        ],
      ],
    },
  ];

  const signatureDateText = data.signatureDate
    ? formatDateBR(data.signatureDate)
    : formatDateBR(data.startDate);
  const placeAndDate = `Praia Grande/SP, ${signatureDateText}.`;

  const primaryBike = data.vehicles[0];
  const hasBattery2 = data.plan.batteriesCount >= 2;
  const maxWeight = primaryBike?.maxWeightKg ? `${primaryBike.maxWeightKg} kg` : "______ kg";
  const scooterValueText = totalAssetValueCents > 0 ? formatBRL(totalAssetValueCents) : "R$ ____________";

  const annexI: MonthlyContractAnnex = {
    title: "ANEXO I: TERMO DE VISTORIA",
    contractRef: contractCode,
    scooterSerial: vehicleSerial(primaryBike),
    pickupDate: `${formatDateBR(data.startDate)}${startTimeLabel}`,
    specsLine: `Potência nominal: ______ W; velocidade máxima de fabricação: ______ km/h; limitador: 32 km/h; largura: ____ cm; entre-eixos: ____ cm; carga máxima: ${maxWeight}; categoria: EMAP.`,
    items: [
      { item: "Scooter e carenagem", pickup: "", returnState: "" },
      { item: "Pneus e freios", pickup: "", returnState: "" },
      { item: "Iluminação e buzina", pickup: "", returnState: "" },
      { item: "Hodômetro e painel", pickup: "", returnState: "" },
      { item: "Bateria 1: identificação", pickup: "Inclusa — nº: ____________", returnState: "" },
      {
        item: hasBattery2 ? "Bateria 2: identificação" : "Bateria 2 (se inclusa)",
        pickup: hasBattery2 ? "Inclusa — nº: ____________" : "Não inclusa no plano",
        returnState: hasBattery2 ? "" : "N/A",
      },
      { item: "Carregador e cabo", pickup: "Incluso", returnState: "" },
      { item: "Chaves / controle", pickup: "", returnState: "" },
      { item: "GPS / funcionamento", pickup: "Incluso", returnState: "" },
      { item: "Suporte de celular", pickup: "Incluso", returnState: "" },
      {
        item: hasDeliveryBox ? "Baú para entregas" : "Baú (se incluso)",
        pickup: hasDeliveryBox ? "Incluso" : "Não incluso no plano",
        returnState: hasDeliveryBox ? "" : "N/A",
      },
      { item: "Outros acessórios", pickup: "", returnState: "" },
    ],
    preExistingDamage: "Avarias pré-existentes: __________________________________________________________________",
    returnDamage: "Avarias constatadas na devolução: ________________________________________________________",
    photoRecord: "Registro fotográfico: ____________________________________________________________________",
    referenceValuesLine: `Valor de referência dos bens: Scooter ${scooterValueText}; bateria unitária R$ __________; carregador R$ __________; demais acessórios R$ __________. Referências para apuração, sem constituir multa automática.`,
    guidelinesLine:
      "Orientações e comprovações: [  ] manual  [  ] recarga  [  ] guarda  [  ] regras de circulação  [  ] teste do limitador  [  ] indicador, campainha e sinalização  [  ] comprovante de propriedade e regularidade.",
    footerNote:
      "Preencher e assinar uma via na retirada e outra na devolução. O aceite não impede contestação de divergências ou vícios ocultos.",
    stageLine: "Etapa desta via:  [  ] Retirada    [  ] Devolução",
  };

  return {
    title: "CONTRATO DE LOCAÇÃO DE SCOOTER ELÉTRICA",
    subtitle: "Equipamento autopropelido para entregas profissionais",
    contractCode,
    lessorLabel,
    periodsCount,
    cycleUnit,
    cyclePlural,
    firstPaymentCents,
    hasDeliveryBox,
    totalAssetValueCents,
    summary: {
      lessorLine,
      lesseeLine,
      scooterLine,
      periodLine,
      planName: data.plan.name,
      planRows,
      planFootnote,
      paymentLine,
      insuranceLine,
      areaLine,
      contactLine,
    },
    introParagraph,
    sections,
    placeAndDate,
    annexI,
  };
}

export function monthlyContractSheetPlainText(data: MonthlyContractSheetData): string {
  const built = buildMonthlyContractSheet(data);
  const lines: string[] = [
    built.title,
    built.subtitle,
    `Contrato nº: ${built.contractCode}`,
    "",
    "QUADRO RESUMO",
    `LOCADORA: ${built.summary.lessorLine}`,
    `LOCATÁRIO(A): ${built.summary.lesseeLine}`,
    `Scooter: ${built.summary.scooterLine}`,
    `Período: ${built.summary.periodLine}`,
    `Plano escolhido: ${built.summary.planName}`,
    ...built.summary.planRows.map((row) => `  ${row.label}: ${row.value}`),
    built.summary.planFootnote,
    `Pagamento: ${built.summary.paymentLine}`,
    `Seguro/proteção: ${built.summary.insuranceLine}`,
    `Área de uso: ${built.summary.areaLine}`,
    `Contato da EletroRent: ${built.summary.contactLine}`,
    "",
    built.introParagraph,
    "",
  ];

  for (const section of built.sections) {
    lines.push(`${section.number}. ${section.title}`);
    for (const clause of section.clauses) {
      lines.push(clause.map((run) => run.text).join(""));
    }
    lines.push("");
  }

  lines.push(built.placeAndDate);
  lines.push("");
  lines.push(built.annexI.title);
  lines.push(`Contrato nº ${built.annexI.contractRef}; Scooter nº de série ${built.annexI.scooterSerial}`);
  lines.push(`Retirada: ${built.annexI.pickupDate}`);
  lines.push(`Especificações confirmadas: ${built.annexI.specsLine}`);
  for (const row of built.annexI.items) {
    lines.push(`- ${row.item}: Retirada [${row.pickup || " "}] | Devolução [${row.returnState || " "}]`);
  }
  lines.push(built.annexI.referenceValuesLine);
  lines.push(built.annexI.footerNote);

  return lines.join("\n");
}

export function monthlyContractSheetMatchesSnapshot(snapshot: string, data: MonthlyContractSheetData): boolean {
  const normalize = (value: string) => value.replace(/\r\n/g, "\n").trim();
  return normalize(snapshot) === normalize(monthlyContractSheetPlainText(data));
}
