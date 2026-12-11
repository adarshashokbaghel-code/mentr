export type Tape = {
  id: string;
  title: string;
  /** One line for the hover card. Stays with the title, not a made-up summary. */
  about: string;
};

/**
 * Latest public uploads on https://www.youtube.com/@HashAndHashmap
 * (channel UCrHKf9X_4GC-qL7FbkkK8ZA). Covers are the YouTube thumbnails.
 */
export const TAPES: Tape[] = [
  { id: "EDwAJS6V-KM", title: "What Does This Python Code Print?", about: "What a short piece of Python prints, walked through on the channel." },
  { id: "_GVD6or4r24", title: "Meesho SDE 1 OA", about: "A Meesho SDE-1 online assessment, on Hash and Hashmap." },
  { id: "w2EVNvFYVdI", title: "A Casual Chess Game", about: "A casual chess game, played and talked through." },
  { id: "hSviFuW7z3g", title: "Stone Game", about: "Stone Game, from the channel's problem films." },
  { id: "IJShgk4H_E8", title: "How to Build Voice Agents", about: "How to build voice agents, on the channel." },
  { id: "LzgB0_hu2G0", title: "Build Your Own Compiler", about: "Building a compiler, from the channel." },
  { id: "sqEozRvX4zU", title: "A Python Compiler in the Browser", about: "A Python compiler that runs in the browser." },
  { id: "eGHfEgcIa6g", title: "Are We Losing the Purpose of Learning?", about: "A film on what learning is for." },
  { id: "_c4PBYK2JGc", title: "Introducing Two5", about: "Introducing Two5." },
  { id: "QPTKBUX14WI", title: "upGrad SDE-1 Interview", about: "An upGrad SDE-1 interview, on the channel." },
  { id: "aukU32KHdC4", title: "Galgotias Robo Dog", about: "The Galgotias robo dog, on the channel." },
  { id: "C-1_sEedyjA", title: "Is Tailwind really Dead?", about: "Is Tailwind really dead? A short take from the channel." },
  { id: "d9YzHQno5oo", title: "What is NGINX?", about: "What NGINX is, on the channel." },
  { id: "q2lRXLhNYqc", title: "WTF Is NGINX?", about: "Another pass at NGINX, on the channel." },
  { id: "HrgpUCCSMQI", title: "Function Composition", about: "Function composition, on the channel." },
];

export function tapeThumb(id: string) {
  return `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}

export function tapeWatch(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

/** Official player. A real play here is what YouTube counts as a view. */
export function tapeEmbed(id: string) {
  const params = new URLSearchParams({
    autoplay: "0",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (typeof window !== "undefined" && window.location.origin) {
    params.set("origin", window.location.origin);
  }
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}
