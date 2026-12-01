/**
 * Quiz da temporada, jogado ao vivo no salão (cada pessoa no próprio celular, via QR code).
 * Um quiz por tema (`themeId`). Pontuação: acerto vale 100 + bônus de rapidez (até 50).
 */
export interface QuizQuestion {
  question: string;
  options: string[];
  /** índice da alternativa correta em `options` */
  answer: number;
  /** curiosidade mostrada depois da resposta */
  fact: string;
}

export interface SeasonQuiz {
  themeId: string;
  title: string;
  secondsPerQuestion: number;
  questions: QuizQuestion[];
}

export const quizzes: SeasonQuiz[] = [
  {
    themeId: 'bridgerton',
    title: 'Quiz da Temporada',
    secondsPerQuestion: 20,
    questions: [
      {
        question: 'Em qual plataforma a série Bridgerton estreou?',
        options: ['Netflix', 'HBO Max', 'Prime Video', 'Disney+'],
        answer: 0,
        fact: 'A série estreou na Netflix no Natal de 2020.',
      },
      {
        question: 'A série é baseada nos livros de qual autora?',
        options: ['Jane Austen', 'Julia Quinn', 'Lisa Kleypas', 'Sarah MacLean'],
        answer: 1,
        fact: 'Cada livro de Julia Quinn conta a história de amor de um dos irmãos Bridgerton.',
      },
      {
        question: 'Quantos irmãos Bridgerton existem?',
        options: ['Seis', 'Sete', 'Oito', 'Nove'],
        answer: 2,
        fact: 'São oito: Anthony, Benedict, Colin, Daphne, Eloise, Francesca, Gregory e Hyacinth.',
      },
      {
        question: 'Os nomes dos irmãos seguem uma regra. Qual?',
        options: ['Nomes de reis ingleses', 'Ordem alfabética, de A a H', 'Nomes de flores', 'Nomes dos avós'],
        answer: 1,
        fact: 'De Anthony a Hyacinth, cada filho começa com a letra seguinte do alfabeto.',
      },
      {
        question: 'Qual é o pseudônimo da autora da coluna de fofocas da alta sociedade?',
        options: ['Lady Danbury', 'Lady Featherington', 'Lady Whistledown', 'Lady Cowper'],
        answer: 2,
        fact: 'A coluna de Lady Whistledown move os bailes, os romances e os escândalos de Londres.',
      },
      {
        question: 'No fim da 1ª temporada, quem é revelada como Lady Whistledown?',
        options: ['Eloise Bridgerton', 'Penelope Featherington', 'Marina Thompson', 'A própria rainha'],
        answer: 1,
        fact: 'A revelação aparece só para o público na última cena da temporada.',
      },
      {
        question: 'Na 1ª temporada, Daphne vive um romance com qual duque?',
        options: ['Simon Basset, Duque de Hastings', 'Duque de Wellington', 'Duque de Edimburgo', 'Duque de Kent'],
        answer: 0,
        fact: 'Daphne e Simon começam fingindo um namoro para afastar pretendentes.',
      },
      {
        question: 'Como a rainha define Daphne logo na estreia dela na temporada?',
        options: ['Estrela do baile', 'Diamante da temporada', 'Rosa da Inglaterra', 'Pérola de Londres'],
        answer: 1,
        fact: 'É daí que vem o nome do nosso cantinho da foto: Diamante da Temporada.',
      },
      {
        question: 'Qual é o nome da mãe dos irmãos Bridgerton?',
        options: ['Portia', 'Agatha', 'Violet', 'Charlotte'],
        answer: 2,
        fact: 'Violet Bridgerton é a matriarca que vive tentando casar os filhos.',
      },
      {
        question: 'A 2ª temporada conta o romance de Anthony com quem?',
        options: ['Edwina Sharma', 'Kate Sharma', 'Siena Rosso', 'Cressida Cowper'],
        answer: 1,
        fact: 'Anthony primeiro corteja Edwina, mas é Kate quem roubou a cena.',
      },
      {
        question: 'Qual é o parentesco entre Kate e Edwina Sharma?',
        options: ['Primas', 'Irmãs', 'Amigas de infância', 'Tia e sobrinha'],
        answer: 1,
        fact: 'Kate é a irmã mais velha e protege Edwina durante toda a temporada.',
      },
      {
        question: 'A 3ª temporada é dedicada a qual casal?',
        options: ['Colin e Penelope', 'Benedict e Sophie', 'Eloise e Theo', 'Francesca e John'],
        answer: 0,
        fact: 'Os amigos de longa data finalmente viram par romântico.',
      },
      {
        question: 'Qual é a paixão artística de Benedict Bridgerton?',
        options: ['Música', 'Poesia', 'Pintura', 'Teatro'],
        answer: 2,
        fact: 'Na 2ª temporada ele chega a estudar numa academia de arte.',
      },
      {
        question: 'Qual é o primeiro nome de Lady Danbury?',
        options: ['Agatha', 'Mary', 'Violet', 'Portia'],
        answer: 0,
        fact: 'Lady Agatha Danbury é a madrinha do Duque e dona das frases mais afiadas da série.',
      },
      {
        question: 'Por que a trilha sonora da série ficou famosa?',
        options: [
          'Só tem músicas de Mozart',
          'O elenco canta canções originais',
          'Músicas pop atuais em versão de quarteto de cordas',
          'A série não tem música',
        ],
        answer: 2,
        fact: 'É a mesma ideia da trilha que toca no nosso salão nesta temporada.',
      },
    ],
  },
];

export const getQuiz = (themeId: string) => quizzes.find((q) => q.themeId === themeId);

/** Título do resultado conforme o número de acertos */
export function quizTitle(correct: number, total: number): string {
  const r = correct / total;
  if (r === 1) return 'Diamante da Temporada';
  if (r >= 0.8) return 'Joia da sociedade';
  if (r >= 0.5) return 'Presença garantida nos bailes';
  if (r >= 0.25) return 'Estreante da temporada';
  return 'Recém-chegado(a) a Londres';
}
