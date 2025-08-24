"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Public = void 0;
const common_1 = require("@nestjs/common");
const auth_type_1 = require("./auth-type");
const Public = () => (0, common_1.SetMetadata)(auth_type_1.PUBLIC_SYMBOL, true);
exports.Public = Public;
//# sourceMappingURL=auth.decorator.js.map