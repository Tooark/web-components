import type { ArkDiagramHighlight, ArkDiagramSpec } from "@tooark/diagram";

// Desenho de exemplo do ark-diagram, comum à story do elemento e às cenas dos wrappers (não é uma story: o nome do
// arquivo fica fora do glob). Uma rede: zonas aninhadas (nuvem › região › rede › sub-redes), cinco nós e cinco arestas.

/** O desenho de exemplo. */
export const SAMPLE_SPEC: ArkDiagramSpec = {
  width: 900,
  height: 440,
  zones: [
    { id: "cloud", label: "Nuvem", x: 150, y: 20, width: 730, height: 400 },
    { id: "region", label: "Região sa-east-1", x: 170, y: 50, width: 690, height: 350, parent: "cloud" },
    { id: "vpc", label: "Rede principal", x: 190, y: 80, width: 650, height: 300, parent: "region", category: "info" },
    {
      id: "public",
      label: "Sub-rede pública",
      x: 210,
      y: 115,
      width: 280,
      height: 245,
      parent: "vpc",
      category: "success"
    },
    {
      id: "private",
      label: "Sub-rede privada",
      x: 530,
      y: 115,
      width: 290,
      height: 245,
      parent: "vpc",
      category: "warning"
    }
  ],
  nodes: [
    { id: "internet", label: "Internet", sublabel: "Usuários", x: 12, y: 200 },
    { id: "gateway", label: "Gateway", sublabel: "Entrada", x: 230, y: 150, zone: "public" },
    { id: "lb", label: "Balanceador", sublabel: "HTTPS :443", x: 230, y: 270, zone: "public" },
    { id: "app", label: "Aplicação", sublabel: "2 instâncias", x: 560, y: 150, zone: "private", category: "primary" },
    { id: "db", label: "Banco de dados", sublabel: "Réplica em espera", x: 560, y: 270, zone: "private" }
  ],
  edges: [
    { id: "e1", from: "internet", to: "gateway", label: "0.0.0.0/0" },
    { id: "e2", from: "gateway", to: "lb" },
    { id: "e3", from: "lb", to: "app", label: ":8080" },
    { id: "e4", from: "app", to: "db", label: ":5432" },
    {
      id: "e5",
      from: "lb",
      to: "db",
      label: "leitura",
      dashed: true,
      points: [
        [294, 345],
        [624, 345]
      ]
    }
  ]
};

/** Os passos do exemplo: o caminho de uma requisição, e o último com falha no banco. */
export const SAMPLE_STEPS: ArkDiagramHighlight[] = [
  {},
  { nodes: ["internet", "gateway"], edges: ["e1"] },
  { nodes: ["gateway", "lb"], edges: ["e2"], zones: ["public"] },
  { nodes: ["lb", "app"], edges: ["e3"] },
  { nodes: ["app"], failedNodes: ["db"], failedEdges: ["e4"] }
];
