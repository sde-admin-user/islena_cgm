"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
exports.SettingsGuard = void 0;
var core_1 = require("@angular/core");
var router_1 = require("@angular/router");
var operators_1 = require("rxjs/operators");
var SettingsGuard = /** @class */ (function () {
    function SettingsGuard(router, usuariosService, usuariosCentroCostosService, sucursalesService, tiposGastosService, cuentasGastosService, proveedoresService) {
        var _this = this;
        this.router = router;
        this.usuariosService = usuariosService;
        this.usuariosCentroCostosService = usuariosCentroCostosService;
        this.sucursalesService = sucursalesService;
        this.tiposGastosService = tiposGastosService;
        this.cuentasGastosService = cuentasGastosService;
        this.proveedoresService = proveedoresService;
        // Listen for route changes to trigger guard logic
        this.router.events
            .pipe(operators_1.filter(function (event) { return event instanceof router_1.NavigationEnd; }))
            .subscribe(function () { return _this.checkUser(); });
    }
    SettingsGuard.prototype.canActivate = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.checkUser()];
            });
        });
    };
    SettingsGuard.prototype.cargarCentrosDeCosto = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        this.usuariosCentroCostosService.centrosCostosUsuario = [];
                        this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento = [];
                        _a = this.usuariosCentroCostosService;
                        return [4 /*yield*/, this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise('U', this.usuariosService.usuario.id)];
                    case 1:
                        _a.centrosCostosUsuario = _c.sent();
                        if (!this.usuariosService.usuario.iD_DEPARTAMENTO) return [3 /*break*/, 3];
                        _b = this.usuariosCentroCostosService;
                        return [4 /*yield*/, this.usuariosCentroCostosService.syncGetCentrosDeCostoToPromise('D', this.usuariosService.usuario.iD_DEPARTAMENTO)];
                    case 2:
                        _b.centrosCostosUsuarioDepartamento =
                            _c.sent();
                        _c.label = 3;
                    case 3:
                        console.log('CCs usuario', this.usuariosCentroCostosService.centrosCostosUsuario);
                        console.log('CCs departamento', this.usuariosCentroCostosService.centrosCostosUsuarioDepartamento);
                        return [2 /*return*/];
                }
            });
        });
    };
    SettingsGuard.prototype.checkUser = function () {
        return __awaiter(this, void 0, Promise, function () {
            var sucursales, tiposGastos, cuentasGastos;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.sucursalesService.syncGetSucursalesToPromise()];
                    case 1:
                        sucursales = _a.sent();
                        this.sucursalesService.sucursales = sucursales;
                        console.log('sucursales', sucursales);
                        return [4 /*yield*/, this.tiposGastosService.syncGetTiposGastosToPtomise()];
                    case 2:
                        tiposGastos = _a.sent();
                        this.tiposGastosService.tiposGastos = sucursales;
                        console.log('tiposGastos', tiposGastos);
                        return [4 /*yield*/, this.cuentasGastosService.syncGetCompaniaCuentaGastosByIdToPromise(1)];
                    case 3:
                        cuentasGastos = _a.sent();
                        this.cuentasGastosService.cuentasGastos = cuentasGastos;
                        console.log('cuentasGastos', cuentasGastos);
                        if (!this.usuariosService.usuario) {
                            this.usuariosService.usuario = JSON.parse(localStorage.getItem('usuario'));
                        }
                        this.cargarCentrosDeCosto();
                        if (!this.usuariosService.usuario) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.setCentroCosto(this.usuariosService.usuario.usuario)];
                    case 4:
                        _a.sent();
                        return [2 /*return*/, true];
                    case 5:
                        this.router.navigate(['/inicio-sesion']);
                        return [2 /*return*/, false];
                }
            });
        });
    };
    SettingsGuard.prototype.setCentroCosto = function (usuario) {
        return __awaiter(this, void 0, Promise, function () {
            var data;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.usuariosCentroCostosService.syncGetUsuarioCentroCostoToPromise(usuario)];
                    case 1:
                        data = _a.sent();
                        data.forEach(function (centro) {
                            if (centro.principal) {
                                _this.usuariosCentroCostosService.centroCosto = centro;
                            }
                        });
                        return [2 /*return*/];
                }
            });
        });
    };
    SettingsGuard = __decorate([
        core_1.Injectable({
            providedIn: 'root'
        })
    ], SettingsGuard);
    return SettingsGuard;
}());
exports.SettingsGuard = SettingsGuard;
