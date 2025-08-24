"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const domain_1 = require("../domain");
const express_session_1 = __importDefault(require("express-session"));
const auth_type_1 = require("./auth-type");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [domain_1.DomainModule],
        providers: [
            {
                provide: auth_type_1.SESSION_MIDDLEWARE_SYMBOL,
                useFactory: () => {
                    return (0, express_session_1.default)({
                        secret: 'your-secret-key',
                        resave: false,
                        saveUninitialized: false,
                    });
                },
            },
        ],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map