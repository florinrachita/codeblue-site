import type { Metadata } from "next";
import { event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: `Frequently asked questions about ${event.fullName}.`,
  path: "/faq",
});

type FaqItem = {
  question: string;
  answer: string;
};

type FaqCategory = {
  title: string;
  items: FaqItem[];
};

const faqCategories: FaqCategory[] = [
  {
    title: "1. Eligibilitate și formarea echipelor",
    items: [
      {
        question:
          "Pot să mă înscriu individual și să fiu repartizat într-o echipă de către organizatori, sau este obligatoriu să am deja o echipă formată?",
        answer:
          "Răspuns în curs de actualizare — precizați aici dacă participanții se pot înscrie individual și beneficia de team matching sau dacă este necesară o echipă deja formată.",
      },
      {
        question:
          "Care este numărul minim și maxim de membri acceptați într-o echipă?",
        answer:
          "Răspuns în curs de actualizare — completați aici limita minimă și maximă de membri per echipă (ex. minim X, maxim Y membri).",
      },
      {
        question:
          "Este obligatoriu ca echipa să fie mixtă (să includă atât studenți la Medicină, cât și studenți la Inginerie), sau pot participa și echipe formate doar dintr-o singură specializare?",
        answer:
          "Răspuns în curs de actualizare — indicați aici dacă echipele interdisciplinare sunt obligatorii, recomandate sau dacă se acceptă și echipe dintr-o singură specializare.",
      },
      {
        question:
          "Pot participa studenți din orice an de studiu (inclusiv anul I) sau de la alte universități/programe de master?",
        answer:
          "Răspuns în curs de actualizare — menționați aici eligibilitatea pe ani de studiu (inclusiv anul I), programe de master și alte universități.",
      },
    ],
  },
  {
    title: "2. Nivel de pregătire și competențe",
    items: [
      {
        question:
          "Ce cunoștințe tehnice sau medicale sunt necesare pentru a putea ține pasul cu cerințele hackathonului?",
        answer:
          "Răspuns în curs de actualizare — detaliați aici nivelul minim recomandat de cunoștințe tehnice, inginerești sau medicale.",
      },
      {
        question:
          "Vor exista mentori disponibili pe parcursul evenimentului pentru a ne ghida pe partea de programare, hardware sau validare clinică?",
        answer:
          "Răspuns în curs de actualizare — specificați programul și ariile de mentorat disponibile (programare, hardware, validare clinică etc.).",
      },
    ],
  },
  {
    title: "3. Logistică, taxe și resurse",
    items: [
      {
        question:
          "Care este valoarea taxei de participare, ce acoperă aceasta și care este termenul limită de plată?",
        answer:
          "Răspuns în curs de actualizare — adăugați aici valoarea taxei (sau mențiunea că participarea este gratuită), ce este inclus și deadline-ul de plată.",
      },
      {
        question:
          "Ce materiale, componente hardware, senzori sau licențe software pun la dispoziție organizatorii și ce trebuie să aducem noi (ex. laptopuri proprii)?",
        answer:
          "Răspuns în curs de actualizare — enumerați resursele puse la dispoziție de organizatori și echipamentele pe care trebuie să le aducă participanții.",
      },
      {
        question:
          "Se asigură mesele, gustările și accesul în spațiul de lucru pe toată durata celor două zile (inclusiv pe timpul nopții)?",
        answer:
          "Răspuns în curs de actualizare — precizați programul meselor/gustărilor și dacă spațiul de lucru este deschis și peste noapte.",
      },
      {
        question:
          "Se oferă cazare sau decontarea transportului pentru participanții care nu sunt din Târgu Mureș?",
        answer:
          "Răspuns în curs de actualizare — clarificați aici dacă se oferă cazare sau decont de transport pentru participanții din afara Târgu Mureșului.",
      },
    ],
  },
  {
    title: "4. Desfășurare și jurizare",
    items: [
      {
        question:
          "Tema sau provocarea exactă se anunță la deschiderea evenimentului sau o vom primi cu câteva zile înainte?",
        answer:
          "Răspuns în curs de actualizare — indicați momentul anunțării temei/provocărilor (înainte de eveniment sau la deschidere).",
      },
      {
        question:
          "Ce trebuie să livrăm la finalul competiției: un prototip fizic funcțional, o simulare software, un plan de business sau doar o prezentare (pitch)?",
        answer:
          "Răspuns în curs de actualizare — precizați livrabilele obligatorii la final (prototip, simulare/demo, pitch, documentație etc.).",
      },
      {
        question:
          "Care sunt criteriile principale de jurizare și cât timp are fiecare echipă pentru prezentarea finală?",
        answer:
          "Răspuns în curs de actualizare — enumerați criteriile de evaluare și durata alocată fiecărei echipe pentru prezentarea finală.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main
      style={{
        maxWidth: "1000px",
        margin: "0 auto",
        padding: "48px 24px 80px",
        color: "#ffffff",
      }}
    >
      <h1
        style={{
          fontSize: "36px",
          fontWeight: "bold",
          marginBottom: "12px",
        }}
      >
        FAQ
      </h1>

      <p
        style={{
          fontSize: "16px",
          opacity: 0.75,
          marginBottom: "40px",
        }}
      >
        Întrebări frecvente despre eligibilitate, echipe, logistică și
        desfășurarea evenimentului.
      </p>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "40px",
        }}
      >
        {faqCategories.map((category) => (
          <section key={category.title}>
            <h2
              style={{
                fontSize: "22px",
                fontWeight: "600",
                marginBottom: "16px",
              }}
            >
              {category.title}
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              {category.items.map((item) => (
                <div
                  key={item.question}
                  style={{
                    borderRadius: "10px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    backgroundColor: "rgba(255, 255, 255, 0.04)",
                    padding: "20px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "17px",
                      fontWeight: "600",
                      margin: "0 0 10px 0",
                    }}
                  >
                    {item.question}
                  </p>

                  <p
                    style={{
                      fontSize: "15px",
                      lineHeight: 1.6,
                      opacity: 0.85,
                      margin: 0,
                    }}
                  >
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}