"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const user_model_1 = require("../modules/user/user.model");
const env_1 = require("../config/env");
const deleteSuperAdmin = async () => {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose_1.default.connect(env_1.config.mongodb.uri);
        console.log('✅ Connected to MongoDB\n');
        console.log('🗑️  Deleting existing super admin...');
        const result = await user_model_1.User.deleteOne({ email: env_1.config.superAdmin.email });
        if (result.deletedCount > 0) {
            console.log('✅ Super admin deleted successfully!\n');
        }
        else {
            console.log('ℹ️  No super admin found to delete\n');
        }
        console.log('✅ Done! Now run: npm run init:system');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};
deleteSuperAdmin();
//# sourceMappingURL=deleteSuperAdmin.js.map