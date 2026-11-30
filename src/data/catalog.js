const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`

export const initialProducts = [
  { id: 'coco-cardigan', name: 'Кардиган «Коко»', category: 'Кардиганы', price: 3490, oldPrice: 3990, image: photo('photo-1434389677669-e08b4cac3105'), color: 'Молочный', badge: '−13%', description: 'Мягкий кардиган для долгих прогулок и очень медленных утра.' },
  { id: 'cloud-knit', name: 'Кофточка «Облако»', category: 'Кофточки', price: 2990, image: photo('photo-1525507119028-ed4c629a60a3'), color: 'Кремовый', badge: 'Новинка', description: 'Невесомая фактура, которая красиво ложится на тело.' },
  { id: 'muse-shirt', name: 'Рубашка «Муза»', category: 'Рубашки', price: 3690, image: photo('photo-1485230895905-ec40ba36b9bc'), color: 'Молочный', description: 'Свободная, спокойная и подходящая ко всему.' },
  { id: 'latte-knit', name: 'Лонгслив «Латте»', category: 'Лонгсливы', price: 2490, image: photo('photo-1515886657613-9f3515b0c78f'), color: 'Тауп', badge: 'В наличии', description: 'Та самая база, к которой хочется возвращаться каждый день.' },
  { id: 'butter-knit', name: 'Кофточка «Масло»', category: 'Кофточки', price: 3190, image: photo('photo-1496747611176-843222e1e57c'), color: 'Тёплый беж', description: 'Нежный силуэт с вниманием к каждой детали.' },
  { id: 'sand-shirt', name: 'Рубашка «Песок»', category: 'Рубашки', price: 3890, image: photo('photo-1529139574466-a303027c1d8b'), color: 'Песочный', description: 'Для образов, в которых легко дышится.' },
];

export const initialPromo = {
  eyebrow: 'мягкое предложение недели',
  title: 'Вторая вещь — ближе к сердцу',
  text: 'Выберите две вещи из раздела «уютная база» и получите −10% на вторую.',
  code: 'NEJNOST10',
  active: true,
};
