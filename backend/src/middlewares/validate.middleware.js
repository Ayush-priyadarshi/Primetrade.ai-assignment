export const validateRequest =
  ({ body, params, query }) =>
  (req, _res, next) => {
    if (body) {
      req.body = body.parse(req.body);
    }

    if (params) {
      req.params = params.parse(req.params);
    }

    if (query) {
      req.query = query.parse(req.query);
    }

    next();
  };
