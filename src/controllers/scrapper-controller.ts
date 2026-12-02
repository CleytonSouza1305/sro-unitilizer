import { config } from "dotenv";
import { RequestHandler } from "express";
import { puppeteerService } from "../services/PuppeteerService.js";
import { HttpError } from "../error/HttpError.js";
import Unitizer from "../model/Unitilizer.js";
import Unitilizer from "../model/Unitilizer.js";
config();

const getUnitilizer: RequestHandler = async (req, res, next) => {
  try {
    const unitilizerData = await puppeteerService.getUnitilizer();

    return res.json(unitilizerData);
  } catch (e) {
    next(e);
  }
};

const closeUnitilizer: RequestHandler = async (req, res, next) => {
  try {
    const { unitilizers } = req.body;

    if (
      !unitilizers ||
      !Array.isArray(unitilizers) ||
      unitilizers.length === 0
    ) {
      throw new HttpError(
        "MISSING_DATA",
        400,
        "É necessário fornecer um array de unitizadores.",
      );
    }

    const data = await puppeteerService.getUnitilizer();

    const results: {
      closeds: {
        message: string;
        unitilizer: string;
      }[];
      error: { unitilizer: string; message: string }[];
    } = {
      closeds: [],
      error: [],
    };

    for (let i = 0; i < unitilizers.length; i++) {
      const currentUnit = unitilizers[i];

      const isValidUnitilizer = data.find(
        (el) => el.unitizador === currentUnit,
      );

      if (!isValidUnitilizer) {
        results.error.push({
          unitilizer: currentUnit,
          message: "Não encontrado na base de dados disponíveis.",
        });
        continue;
      }

      const direction = isValidUnitilizer.direcao ?? isValidUnitilizer.plano;
      if (direction.toLowerCase().includes("cajamar")) {
        results.error.push({
          unitilizer: isValidUnitilizer.unitizador,
          message: `Bloqueado: Não é possível enviar os dados de "${direction}", necessário encaminhar manualmente`,
        });
        continue;
      }

      const wasClosed = await puppeteerService.closeUnitilizerPuppeteer(
        isValidUnitilizer.unitizador,
      );

      const unitizer = wasClosed?.unitilizer?.toUpperCase();

      if (wasClosed?.success) {
        const saveOnDb = await Unitilizer.closeUnit(
          isValidUnitilizer,
          req.user.id,
        );

        results.closeds.push({
          message: `Unitizador "${unitizer}" fechado com sucesso por "${saveOnDb.user.name}"`,
          unitilizer: unitizer,
        });
      } else {
        results.error.push({
          unitilizer: unitizer,
          message: `Não foi possível fechar o unitizador "${unitizer}".`,
        });
      }
    }

    if (!req.user) {
      throw new HttpError(
        "UNAUTHORIZED",
        401,
        "Usuário não autenticado para realizar esta operação.",
      );
    }

    try {
      for (let i = 0; i < results.closeds.length; i++) {
        const currentData = results.closeds[i];
        if (!currentData) {
          throw new HttpError(
            "UNITILIZER_NOT_EXISTS",
            404,
            "Ocorreu um erro ao salvar as unidades fechadas, item não encontrado.",
          );
        }

        i++;
      }
    } catch (e) {
      throw new HttpError(
        "DATABASE_SAVE_FAILED",
        500,
        "Ocorreu um erro ao salvar as unidades fechadas no banco de dados.",
      );
    }

    res.json({ results });
  } catch (e) {
    next(e);
  }
};

const allObjects: RequestHandler = async (req, res, next) => {
  try {
    const objects = await Unitilizer.totalObjectsToday();
    res.json(objects);
  } catch (e) {
    next(e);
  }
};

const getAvaliableUnit: RequestHandler = async (req, res, next) => {
  try {
    const data = await puppeteerService.searchUnitilizer();
    res.json(data);
  } catch (e) {
    next(e);
  }
};

const dowloadUnitReq: RequestHandler = async (req, res, next) => {
  try {
    const data = req.body.positions;

    const unitilizers = await puppeteerService.downloadUnit(data);
    res.json(unitilizers);
  } catch (e) {
    next(e);
  }
};

const getPendingReq: RequestHandler = async (req, res, next) => {
  try {
    const { initialDate } = req.query;

    const isValidDate =
      typeof initialDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(initialDate);

    const date = isValidDate
      ? initialDate
      : new Date().toLocaleDateString("sv-SE");

    const data = await puppeteerService.getObjectPending(date);

    const itens = data.reduce(
      (acc, item) => {
        if (item.servico === "SEDEX") {
          acc.sedex.push(item);
        } else if (item.servico === "PAC") {
          acc.pac.push(item);
        } else {
          acc.todos.push(item);
        }

        return acc;
      },
      { sedex: [], pac: [], todos: [] },
    );
    res.json(itens);
  } catch (e) {
    next(e);
  }
};

const linkObjectReq: RequestHandler = async (req, res, next) => {
  try {
    const { label } = req.params;
    if (typeof label !== "string") {
      throw new HttpError(
        "INVALID_LABEL_FORMAT",
        400,
        `Formato inválido ou faltando para formato de etiqueta.`,
      );
    }

    const data = await puppeteerService.linkObject(label.toUpperCase());

    if (!data || data === "" || (Array.isArray(data) && data.length === 0)) {
      throw new HttpError(
        "NO_RESPONSE",
        400,
        "Response vazia devolvida pela API",
      );
    }
    res.json(data);
  } catch (e) {
    next(e);
  }
};

export {
  getUnitilizer,
  closeUnitilizer,
  allObjects,
  getAvaliableUnit,
  dowloadUnitReq,
  getPendingReq,
  linkObjectReq,
};
