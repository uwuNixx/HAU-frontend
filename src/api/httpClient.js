import axios, { AxiosError } from 'axios';

const seedApplications = [
  { id: 1, type: 'Сантехника', comment: 'Капает кран', status: 'Не рассмотрено', dueDate: '27.09.2026', linkedDispatcher: '-' },
  { id: 2, type: 'Электрика', comment: 'Освещение между этажами 4 и 5 мигает', status: 'Не рассмотрено', dueDate: '31.09.2026', linkedDispatcher: '-' },
  { id: 3, type: 'Обслуживание лифтов', comment: 'Не работают кнопки ручного открывания и закрывания дверей', status: 'Выполнено', dueDate: '17.09.2026', linkedDispatcher: '147209' },
  { id: 4, type: 'Сантехника', comment: 'Нужно заменить гармошку под раковиной', status: 'Выполнено', dueDate: '13.09.2026', linkedDispatcher: '147244' },
  { id: 5, type: 'Сантехника', comment: 'Не придумала', status: 'Рассмотрено', dueDate: '23.09.2026', linkedDispatcher: '147337' },
  { id: 6, type: 'Электрика', comment: 'Не горит лампочка у подъезда номер 3', status: 'Рассмотрено', dueDate: '28.09.2026', linkedDispatcher: '147613' },
];

let applications = seedApplications.map((item) => ({ ...item }));

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const parseBody = (data) => {
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }
  return data;
};

const okResponse = (config, data, status = 200) => ({
  data,
  status,
  statusText: status === 201 ? 'Created' : 'OK',
  headers: {},
  config,
  request: null,
});

async function mockAdapter(config) {
  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';
  const body = parseBody(config.data);

  if (method === 'get' && url === '/applications') {
    await delay(700);
    return okResponse(config, applications.map((item) => ({ ...item })));
  }

  if (method === 'get' && /^\/applications\/\d+$/.test(url)) {
    const id = Number(url.split('/').pop());
    const found = applications.find((item) => item.id === id);
    if (!found) {
      throw new AxiosError('Application not found', AxiosError.ERR_BAD_REQUEST, config, null, okResponse(config, null, 404));
    }
    return okResponse(config, { ...found });
  }

  if (method === 'post' && url === '/applications') {
    const nextId = applications.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
    const created = { ...body, id: body.id || nextId };
    applications.push(created);
    return okResponse(config, { ...created }, 201);
  }

  const itemMatch = /^\/applications\/(\d+)$/.exec(url);

  if (method === 'put' && itemMatch) {
    const id = Number(itemMatch[1]);
    const index = applications.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new AxiosError('Application not found', AxiosError.ERR_BAD_REQUEST, config, null, okResponse(config, null, 404));
    }
    applications[index] = { ...applications[index], ...body, id };
    return okResponse(config, { ...applications[index] });
  }

  if (method === 'delete' && itemMatch) {
    const id = Number(itemMatch[1]);
    applications = applications.filter((item) => item.id !== id);
    return okResponse(config, { success: true });
  }

  throw new AxiosError(`Unknown route: ${method.toUpperCase()} ${url}`, AxiosError.ERR_BAD_REQUEST, config, null, okResponse(config, null, 404));
}

const httpClient = axios.create({
  adapter: mockAdapter,
});

export default httpClient;
