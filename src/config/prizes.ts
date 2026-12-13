export interface Prize {
  id: string;
  name: string;
  image: string;
  quantity: number;
}
export const initialPrizes: Prize[] = [
  ["mug", "Термокружка", "1.png", 3],
  ["power-bank", "Power Bank", "2.png", 3],
  ["headphones", "Беспроводные наушники", "3.png", 2],
  ["blanket", "Новогодний плед", "4.png", 2],
  ["speaker", "Портативная колонка", "5.png", 2],
  ["sweets", "Сладкий набор", "6.png", 4],
  ["board-game", "Настольная игра", "7.png", 2],
  ["ozon", "Сертификат Ozon", "8.png", 3],
  ["surprise", "Подарок-сюрприз", "9.png", 2],
].map(([id, name, image, quantity]) => ({
  id: String(id),
  name: String(name),
  image: `${import.meta.env.BASE_URL}art/${image}`,
  quantity: Number(quantity),
}));
