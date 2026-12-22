import type { TextRun } from "./contractSheet";
import { formatCnpj, formatCpf } from "./documents";
import { formatBRL } from "./money";
import { formatPhone } from "./phone";
import { formatDateBR, monthlyContractBillingPeriods } from "./text";

export type MonthlyLessorInfo = {
  legalName: string;
  tradeName: string;
  cnpj: string;
  address: string;
  city: string;
  phone: string;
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
  lesseePhone: string;
  lesseeAddress: string | null;
  lesseeCnh: string | null;
  lesseeCnhExpiry: string | null;
  startDate: string;
  expectedEndDate: string;
  vehicles: MonthlyVehicleInfo[];
  plan: MonthlyPlanSnapshot;
  totalCents: number;
};

export type MonthlyContractSection = {
  number: number;
  title: string;
  highlight?: boolean;
  clauses: TextRun[][];
};

export type MonthlyContractBuilt = {
  title: string;
  subtitle: string;
  lessorLabel: string;
  periodsCount: number;
  cycleUnit: string;
  cyclePlural: string;
  totalAssetValueCents: number;
  requiresLicense: boolean;
  sections: MonthlyContractSection[];
};

function vehicleLabel(v: MonthlyVehicleInfo): string {
  const base = [v.brand, v.model, v.year ? String(v.year) : "", v.color].filter(Boolean).join(" ").trim();
  const extras = [
    v.code ? `Cód. ${v.code}` : "",
    v.plate ? `Placa ${v.plate}` : "Sem placa (autopropelido/elétrico)",
    v.chassis ? `Chassi ${v.chassis}` : "",
  ].filter(Boolean);
  return `${base} (${extras.join(" · ")})`;
}

export function buildMonthlyContractSheet(data: MonthlyContractSheetData): MonthlyContractBuilt {
  const periodsCount = monthlyContractBillingPeriods(data.startDate, data.expectedEndDate, data.plan.billingCycle);
  const isWeekly = data.plan.billingCycle === "WEEKLY";
  const cycleUnit = isWeekly ? "semana" : "mês";
  const cyclePlural = isWeekly ? "semanas" : "meses";
  const totalAssetValueCents = data.vehicles.reduce((sum, v) => sum + v.assetValueCents, 0);
  const hasCnh = Boolean(data.lesseeCnh && data.lesseeCnh.trim().length > 0);
  const hasPlate = data.vehicles.some((v) => Boolean(v.plate && v.plate.trim().length > 0));
  const requiresLicense = hasCnh || hasPlate;
  const lessorName = data.lessor.legalName.trim() || data.lessor.tradeName.trim() || "EletroRent Locações";
  const maxWeights = data.vehicles
    .filter((v) => v.maxWeightKg > 0)
    .map((v) => `${v.brand} ${v.model}: até ${v.maxWeightKg} kg`);

  const dueText = data.plan.dueDay
    ? `com vencimento preferencial no dia ${data.plan.dueDay} de cada período`
    : isWeekly
      ? "com vencimento semanal antecipado no mesmo dia da semana da retirada"
      : "com vencimento mensal antecipado no mesmo dia do mês da retirada";

  const sections: MonthlyContractSection[] = [
    {
      number: 1,
      title: "1. OBJETO E FINALIDADE DE USO",
      clauses: [
        [
          { text: "Pelo presente instrumento particular de locação de bem móvel por prazo determinado (arts. 565 e seguintes do Código Civil), a " },
          { text: "LOCADORA", strong: true },
          { text: " loca ao " },
          { text: "LOCATÁRIO", strong: true },
          { text: " o(s) veículo(s) elétrico(s) e acessórios descritos no Quadro-Resumo acima, vinculados ao plano " },
          { text: data.plan.name, strong: true },
          { text: "." },
        ],
        [
          { text: "O veículo destina-se ao uso pessoal ou profissional (entregas/mobilidade urbana) pelo próprio " },
          { text: "LOCATÁRIO", strong: true },
          { text: ", não implicando em qualquer hipótese transferência de propriedade, posse definitiva, vínculo empregatício, societário ou de representação entre as partes." },
        ],
      ],
    },
    {
      number: 2,
      title: "2. PRAZO MÍNIMO, RENOVAÇÃO E AVISO PRÉVIO",
      clauses: [
        [
          { text: "A presente locação possui " },
          { text: `prazo mínimo de fidelidade de ${data.plan.minMonths} (${data.plan.minMonths === 3 ? "três" : String(data.plan.minMonths)}) meses`, strong: true },
          { text: `, com início em ${formatDateBR(data.startDate)} e término mínimo previsto em ${formatDateBR(data.expectedEndDate)}.` },
        ],
        [
          { text: "Cumprido o prazo mínimo de fidelidade sem manifestação em contrário, o contrato será renovado automaticamente por períodos sucessivos de 30 (trinta) dias, mantidas as condições do plano contratado." },
        ],
        [
          { text: "Após o cumprimento integral do prazo mínimo, qualquer das partes poderá encerrar a locação sem multa rescisória mediante " },
          { text: "aviso prévio de 30 (trinta) dias", strong: true },
          { text: " formalizado por escrito (WhatsApp ou e-mail)." },
        ],
      ],
    },
    {
      number: 3,
      title: "3. RESCISÃO ANTECIPADA PELO LOCATÁRIO",
      clauses: [
        [
          { text: "Caso o " },
          { text: "LOCATÁRIO", strong: true },
          { text: " devolva o veículo ou solicite o encerramento do contrato antes do término do prazo mínimo de " },
          { text: `${data.plan.minMonths} meses`, strong: true },
          { text: ", ficará sujeito ao pagamento de " },
          { text: `multa rescisória compensatória de ${data.plan.earlyTerminationFeePct}% sobre o saldo das parcelas restantes`, strong: true },
          { text: " até completar o período mínimo contratado, " },
          { text: `limitada ao valor da caução (${formatBRL(data.plan.depositCents)})`, strong: true },
          { text: "." },
        ],
        [
          { text: "O valor da multa rescisória, bem como eventuais parcelas vencidas, quilometragem excedente ou avarias apuradas na vistoria de devolução, poderá ser compensado diretamente do valor da caução." },
        ],
      ],
    },
    {
      number: 4,
      title: "4. RESCISÃO PELA LOCADORA E RETOMADA DO VEÍCULO",
      clauses: [
        [
          { text: "A " },
          { text: "LOCADORA", strong: true },
          { text: " poderá rescindir o contrato de pleno direito, independentemente de aviso prévio, exigindo a devolução imediata do veículo e procedendo ao bloqueio remoto ou recolhimento em caso de: (a) inadimplência de qualquer parcela; (b) cessão, empréstimo ou condução por terceiro; (c) mau uso, adulteração ou negligência; (d) não comparecimento às revisões preventivas agendadas; ou (e) infração grave às leis de trânsito ou a qualquer cláusula deste instrumento." },
        ],
      ],
    },
    {
      number: 5,
      title: "5. VALOR, PERIODICIDADE, VENCIMENTO, MORA E REAJUSTE",
      clauses: [
        [
          { text: "Pela locação, o " },
          { text: "LOCATÁRIO", strong: true },
          { text: " pagará à " },
          { text: "LOCADORA", strong: true },
          { text: " o valor de " },
          { text: `${formatBRL(data.plan.priceCents)} por ${cycleUnit}`, strong: true },
          { text: ` (por veículo), ${dueText}, totalizando o valor previsto de ${formatBRL(data.totalCents)} para o período mínimo estimado de ${periodsCount} ${periodsCount === 1 ? cycleUnit : cyclePlural}.` },
        ],
        [
          { text: "O atraso no pagamento sujeitará o " },
          { text: "LOCATÁRIO", strong: true },
          { text: " a " },
          { text: "multa de mora de 2% (dois por cento)", strong: true },
          { text: " sobre o valor em aberto e " },
          { text: "juros de 1% (um por cento) ao mês", strong: true },
          { text: " (pro rata die), além da possibilidade de suspensão do uso, bloqueio remoto e recolhimento do veículo sem prejuízo da cobrança dos valores devidos." },
        ],
        [
          { text: "Em caso de renovação após 12 (doze) meses, os valores poderão ser reajustados anualmente pela variação positiva do IPCA ou índice oficial que vier a substituí-lo." },
        ],
      ],
    },
    {
      number: 6,
      title: "6. CAUÇÃO (GARANTIA)",
      clauses: [
        [
          { text: "No ato da contratação, o " },
          { text: "LOCATÁRIO", strong: true },
          { text: " presta caução no valor de " },
          { text: formatBRL(data.plan.depositCents), strong: true },
          { text: ", destinada a garantir o cumprimento das obrigações contratuais, incluindo parcelas em aberto, quilometragem excedente, avarias, falta de acessórios, multas de trânsito e eventual multa por rescisão antecipada." },
        ],
        [
          { text: "Encerrada a locação com a devolução integral do veículo e de todos os acessórios, e após vistoria final e apuração de eventuais pendências ou autuações de trânsito, o saldo remanescente da caução será devolvido ao " },
          { text: "LOCATÁRIO", strong: true },
          { text: " em até " },
          { text: "45 (quarenta e cinco) dias corridos", strong: true },
          { text: "." },
        ],
      ],
    },
    {
      number: 7,
      title: "7. FRANQUIA DE QUILOMETRAGEM E KM EXCEDENTE",
      clauses: [
        [
          { text: "O plano contratado (" },
          { text: data.plan.name, strong: true },
          { text: ") inclui franquia de " },
          { text: `${data.plan.includedKm} km por ${cycleUnit}`, strong: true },
          { text: ", apurada conforme leitura do hodômetro/telemetria do veículo." },
        ],
        [
          { text: "A quilometragem que ultrapassar a franquia contratada será cobrada à razão de " },
          { text: `${formatBRL(data.plan.extraKmCents)} por quilômetro excedente`, strong: true },
          { text: ", apurada periodicamente ou no encerramento do contrato, podendo ser cobrada na parcela seguinte ou descontada da caução. Eventual franquia não utilizada não é cumulativa para períodos seguintes." },
        ],
      ],
    },
    {
      number: 8,
      title: "8. ENTREGA, DEVOLUÇÃO E VISTORIA",
      clauses: [
        [
          { text: "A entrega e a devolução do veículo, baterias, carregador e demais acessórios serão formalizadas mediante " },
          { text: "checklist de vistoria e registro fotográfico", strong: true },
          { text: " assinados ou confirmados eletronicamente pelas partes, servindo como prova plena do estado de conservação e da quilometragem inicial e final." },
        ],
        [
          { text: "O veículo deverá ser devolvido nas mesmas condições de conservação, limpeza e funcionamento em que foi recebido, ressalvado o desgaste natural decorrente do uso regular." },
        ],
      ],
    },
    {
      number: 9,
      title: "9. OBRIGAÇÕES DA LOCADORA E DO LOCATÁRIO",
      clauses: [
        [
          { text: "Obrigações da LOCADORA:", strong: true },
          { text: " entregar o veículo e acessórios em plenas condições de uso e segurança; realizar a manutenção preventiva periódica e os reparos decorrentes de desgaste natural; prestar suporte técnico conforme condições do plano." },
        ],
        [
          { text: "Obrigações do LOCATÁRIO:", strong: true },
          { text: " zelar pela conservação e guarda segura do veículo e acessórios; respeitar rigorosamente o Código de Trânsito Brasileiro e as normas municipais; observar o limite de peso máximo do equipamento" },
          { text: maxWeights.length > 0 ? ` (${maxWeights.join("; ")})` : "" },
          { text: "; não trafegar na areia da praia ou locais proibidos; comunicar qualquer defeito, avaria ou pane em até 24 (vinte e quatro) horas; e comparecer às revisões preventivas agendadas pela LOCADORA." },
        ],
      ],
    },
    {
      number: 10,
      title: "10. MANUTENÇÃO, AVARIAS, BATERIAS E ACESSÓRIOS",
      clauses: [
        [
          { text: "A manutenção preventiva e o desgaste natural de componentes correm por conta da " },
          { text: "LOCADORA", strong: true },
          { text: ". Quaisquer avarias decorrentes de quedas, colisões, mau uso, negligência, sobrecarga, exposição indevida à água/areia ou intervenção de terceiros não autorizados serão de responsabilidade exclusiva do " },
          { text: "LOCATÁRIO", strong: true },
          { text: ", que arcará com peças e mão de obra." },
        ],
        [
          { text: "O plano contempla " },
          { text: `${data.plan.batteriesCount} ${data.plan.batteriesCount === 1 ? "bateria" : "baterias"}`, strong: true },
          { text: data.plan.includedItems.trim() ? ` e os seguintes itens: ${data.plan.includedItems.trim()}.` : "." },
          { text: " É obrigatório utilizar exclusivamente o carregador e as baterias fornecidos pela LOCADORA, respondendo o LOCATÁRIO integralmente por perda, dano, extravio ou violação de lacres." },
        ],
      ],
    },
    {
      number: 11,
      title: "11. FURTO, ROUBO, SINISTRO E APROPRIAÇÃO INDÉBITA",
      clauses: [
        [
          { text: "Em caso de furto, roubo, sinistro grave ou perda total, o " },
          { text: "LOCATÁRIO", strong: true },
          { text: " deverá comunicar a " },
          { text: "LOCADORA", strong: true },
          { text: " imediatamente e registrar Boletim de Ocorrência em até " },
          { text: "24 (vinte e quatro) horas", strong: true },
          { text: ", obrigando-se a indenizar o valor estipulado do bem em " },
          { text: formatBRL(totalAssetValueCents), strong: true },
          { text: " (mais acessórios extraviados), sem prejuízo das parcelas vencidas até a data do evento." },
        ],
        [
          { text: "A não devolução do veículo após rescisão, término do contrato ou notificação formal da LOCADORA caracterizará esbulho possessório e apropriação indébita (art. 168 do Código Penal), sujeitando o LOCATÁRIO às medidas cíveis e criminais cabíveis." },
        ],
      ],
    },
    {
      number: 12,
      title: "12. MULTAS DE TRÂNSITO E INDICAÇÃO DE CONDUTOR",
      clauses: [
        [
          { text: "Todas as infrações e multas de trânsito cometidas durante a vigência da locação são de responsabilidade exclusiva do " },
          { text: "LOCATÁRIO", strong: true },
          { text: ", que autoriza expressamente sua indicação como real condutor infrator perante os órgãos de trânsito (art. 257 do CTB) e obriga-se ao reembolso integral das penalidades e taxas administrativas correspondentes, inclusive se notificadas após a devolução do veículo." },
        ],
      ],
    },
    {
      number: 13,
      title: "13. PROIBIÇÃO DE EMPRÉSTIMO, CESSÃO OU SUBLOCAÇÃO",
      clauses: [
        [
          { text: "É expressamente proibida a cessão, sublocação, empréstimo ou entrega da condução do veículo a terceiros, sob qualquer pretexto." },
          { text: " O descumprimento acarreta rescisão imediata por justa causa, perda do benefício de fidelidade e responsabilização integral do " },
          { text: "LOCATÁRIO", strong: true },
          { text: " por todos os danos, sinistros e infrações ocorridos." },
        ],
      ],
    },
    {
      number: 14,
      title: "14. HABILITAÇÃO E CONDIÇÕES DE CONDUÇÃO",
      clauses: requiresLicense
        ? [
            [
              { text: "Por tratar-se de locação vinculada a condutor habilitado e/ou veículo registrado com placa, o " },
              { text: "LOCATÁRIO", strong: true },
              { text: " declara possuir habilitação válida e vigente (CNH categoria A ou ACC" },
              { text: hasCnh ? `, registro nº ${data.lesseeCnh!.trim()}${data.lesseeCnhExpiry ? ` — validade ${formatDateBR(data.lesseeCnhExpiry)}` : ""}` : "" },
              { text: "), comprometendo-se a mantê-la regular durante toda a locação e a utilizar capacete de segurança e equipamentos obrigatórios." },
            ],
            [
              { text: "O LOCATÁRIO assume inteira responsabilidade por eventual suspensão, cassação ou vencimento de sua habilitação, devendo comunicar imediatamente a LOCADORA e suspender a condução do veículo." },
            ],
          ]
        : [
            [
              { text: "Por tratar-se de equipamento elétrico autopropelido/sem exigência legal de CNH no cadastro, o " },
              { text: "LOCATÁRIO", strong: true },
              { text: " declara ser maior de 18 anos (ou legalmente emancipado), estar plenamente apto física e mentalmente para a condução segura do veículo e ter plena ciência das regras de circulação aplicáveis." },
            ],
            [
              { text: "O uso de capacete de segurança é obrigatório/altamente recomendado conforme a via de circulação, devendo o LOCATÁRIO respeitar os limites de velocidade, ciclovias e normas do CONTRAN e do município." },
            ],
          ],
    },
    {
      number: 15,
      title: "15. RESPONSABILIDADE EXCLUSIVA DO LOCATÁRIO, ISENÇÃO DA LOCADORA E DIREITO DE REGRESSO",
      highlight: true,
      clauses: [
        [
          { text: "CLÁUSULA EM DESTAQUE (CDC, ART. 54, § 4º): ", strong: true },
          { text: "O " },
          { text: "LOCATÁRIO", strong: true },
          { text: " assume integral e exclusivamente todos os riscos inerentes à condução e guarda do veículo locado, respondendo isoladamente na esfera " },
          { text: "civil, criminal e administrativa", strong: true },
          { text: " por quaisquer acidentes de trânsito, quedas, lesões pessoais próprias, invalidez ou óbito que venha a sofrer, bem como por " },
          { text: "danos materiais, corporais, estéticos ou morais causados a terceiros, inclusive atropelamentos, colisões e danos a patrimônio público ou privado", strong: true },
          { text: "." },
        ],
        [
          { text: "Na relação contratual entre as partes, fica expressamente ajustada a " },
          { text: "ISENÇÃO DE RESPONSABILIDADE DA LOCADORA", strong: true },
          { text: " por quaisquer eventos, acidentes ou prejuízos decorrentes da condução, imprudência, imperícia, negligência ou desrespeito às normas de trânsito pelo LOCATÁRIO." },
        ],
        [
          { text: "DIREITO DE REGRESSO E REEMBOLSO INTEGRAL: ", strong: true },
          { text: "Caso a " },
          { text: "LOCADORA", strong: true },
          { text: " venha a ser acionada judicial ou extrajudicialmente por terceiros vítimas de acidente envolvendo o veículo locado (inclusive por força da responsabilidade solidária prevista na Súmula 492 do STF), o " },
          { text: "LOCATÁRIO", strong: true },
          { text: " obriga-se ao " },
          { text: "reembolso integral", strong: true },
          { text: " de todas as indenizações, acordos, custas processuais, despesas e honorários advocatícios suportados pela LOCADORA, assegurado o pleno " },
          { text: "direito de regresso (art. 934 do Código Civil)", strong: true },
          { text: " e autorizada a compensação imediata na caução." },
        ],
        [
          { text: "Ressalva legal: a isenção ajustada nesta cláusula aplica-se entre as partes e não afasta eventual responsabilidade legal da LOCADORA por defeito comprovado do próprio equipamento ou falha de manutenção preventiva sob sua responsabilidade exclusiva." },
        ],
      ],
    },
    {
      number: 16,
      title: "16. SEGURO, COMUNICAÇÕES, ASSINATURA ELETRÔNICA E FORO",
      clauses: [
        [
          { text: "O valor da locação não inclui seguro contra danos próprios, terceiros, roubo ou furto, salvo se expressamente contratado em termo aditivo; na ausência de cobertura securitária, os riscos correm integralmente por conta do " },
          { text: "LOCATÁRIO", strong: true },
          { text: "." },
        ],
        [
          { text: "As partes reconhecem como válidas e eficazes as comunicações, avisos e notificações enviados por WhatsApp e/ou e-mail cadastrados, bem como a validade jurídica da presente assinatura eletrônica com registro de data, hora, IP e hash criptográfico do conteúdo." },
        ],
        [
          { text: "Fica eleito o foro da comarca de " },
          { text: "Praia Grande - SP", strong: true },
          { text: " para dirimir quaisquer controvérsias oriundas deste contrato, com renúncia a qualquer outro, por mais privilegiado que seja." },
        ],
      ],
    },
  ];

  return {
    title: `CONTRATO DE LOCAÇÃO MENSAL DE VEÍCULO ELÉTRICO #${data.number}`,
    subtitle: `Locação de Bem Móvel por Prazo Determinado · Fidelidade Mínima de ${data.plan.minMonths} Meses`,
    lessorLabel: lessorName,
    periodsCount,
    cycleUnit,
    cyclePlural,
    totalAssetValueCents,
    requiresLicense,
    sections,
  };
}

function runsToPlain(runs: TextRun[]): string {
  return runs.map((r) => r.text).join("");
}

export function monthlyContractSheetPlainText(data: MonthlyContractSheetData): string {
  const built = buildMonthlyContractSheet(data);
  const lines: string[] = [
    built.title,
    built.subtitle,
    "",
    "QUADRO-RESUMO",
    `LOCADORA: ${built.lessorLabel}`,
    `CNPJ: ${formatCnpj(data.lessor.cnpj)}`,
    `ENDEREÇO DA LOCADORA: ${[data.lessor.address, data.lessor.city].filter(Boolean).join(" - ")}`,
    `TELEFONE DA LOCADORA: ${formatPhone(data.lessor.phone)}`,
    "",
    `LOCATÁRIO(A): ${data.lesseeName}`,
    `CPF: ${formatCpf(data.lesseeCpf)}`,
    `TELEFONE: ${formatPhone(data.lesseePhone)}`,
    `ENDEREÇO: ${data.lesseeAddress?.trim() ?? ""}`,
    ...(data.lesseeCnh?.trim()
      ? [`CNH: ${data.lesseeCnh.trim()}${data.lesseeCnhExpiry ? ` (Validade: ${formatDateBR(data.lesseeCnhExpiry)})` : ""}`]
      : []),
    "",
    "VEÍCULO(S) LOCADO(S):",
    ...data.vehicles.map((v) => {
      const weight = v.maxWeightKg > 0 ? ` · Peso máx. ${v.maxWeightKg} kg` : "";
      return `- ${vehicleLabel(v)} · Valor do bem: ${formatBRL(v.assetValueCents)}${weight}`;
    }),
    "",
    "CONDIÇÕES COMERCIAIS DO PLANO:",
    `Plano: ${data.plan.name}`,
    `Periodicidade: ${data.plan.billingCycle === "WEEKLY" ? "Semanal" : "Mensal"}`,
    `Valor da parcela: ${formatBRL(data.plan.priceCents)} / ${built.cycleUnit}`,
    `Período mínimo: ${formatDateBR(data.startDate)} a ${formatDateBR(data.expectedEndDate)} (${data.plan.minMonths} meses · ${built.periodsCount} ${built.periodsCount === 1 ? built.cycleUnit : built.cyclePlural})`,
    `Valor total previsto do período mínimo: ${formatBRL(data.totalCents)}`,
    `Franquia de quilometragem: ${data.plan.includedKm} km / ${built.cycleUnit}`,
    `KM excedente: ${formatBRL(data.plan.extraKmCents)} / km`,
    `Caução: ${formatBRL(data.plan.depositCents)}`,
    `Baterias inclusas: ${data.plan.batteriesCount}`,
    ...(data.plan.includedItems.trim() ? [`Itens inclusos: ${data.plan.includedItems.trim()}`] : []),
    ...(data.plan.dueDay ? [`Dia de vencimento preferencial: dia ${data.plan.dueDay}`] : []),
    `Multa rescisória antecipada: ${data.plan.earlyTerminationFeePct}% sobre parcelas restantes (limitada à caução)`,
    "",
  ];

  for (const section of built.sections) {
    lines.push(section.title);
    section.clauses.forEach((clause, idx) => {
      lines.push(`${section.number}.${idx + 1}. ${runsToPlain(clause)}`);
    });
    lines.push("");
  }

  return lines.join("\n").trimEnd();
}

function normalizeMonthlySheet(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function monthlyContractSheetMatchesSnapshot(
  snapshot: string,
  data: MonthlyContractSheetData,
): boolean {
  return normalizeMonthlySheet(snapshot) === normalizeMonthlySheet(monthlyContractSheetPlainText(data));
}
