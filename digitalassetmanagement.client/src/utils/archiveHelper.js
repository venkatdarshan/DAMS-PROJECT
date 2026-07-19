import { getAllSettings, createSetting, updateSetting } from "../api/settingApi";

export const getArchivedAssetIds = async () => {
    try {
        const settings = await getAllSettings();
        const list = Array.isArray(settings) ? settings : (settings.data || []);
        const setting = list.find(s => s.settingKey === "archived_asset_ids");
        if (!setting || !setting.settingValue) return [];
        return setting.settingValue.split(",").map(id => Number(id)).filter(id => !isNaN(id));
    } catch (e) {
        console.error("Error reading archived assets:", e);
        return [];
    }
};

export const archiveAssetId = async (assetId) => {
    try {
        const settings = await getAllSettings();
        const list = Array.isArray(settings) ? settings : (settings.data || []);
        const setting = list.find(s => s.settingKey === "archived_asset_ids");
        
        let currentIds = [];
        if (setting && setting.settingValue) {
            currentIds = setting.settingValue.split(",").map(id => Number(id)).filter(id => !isNaN(id));
        }
        
        const numericId = Number(assetId);
        if (!currentIds.includes(numericId)) {
            currentIds.push(numericId);
        }
        
        const newValue = currentIds.join(",");
        const payload = {
            settingKey: "archived_asset_ids",
            settingValue: newValue,
            description: "Stored list of archived asset IDs"
        };
        
        if (setting) {
            const id = setting.id || setting.settingId;
            await updateSetting(id, payload);
        } else {
            await createSetting(payload);
        }
        return true;
    } catch (e) {
        console.error("Error archiving asset:", e);
        return false;
    }
};

export const restoreAssetId = async (assetId) => {
    try {
        const settings = await getAllSettings();
        const list = Array.isArray(settings) ? settings : (settings.data || []);
        const setting = list.find(s => s.settingKey === "archived_asset_ids");
        
        if (!setting || !setting.settingValue) return true;
        
        const currentIds = setting.settingValue.split(",").map(id => Number(id)).filter(id => !isNaN(id));
        const numericId = Number(assetId);
        const newIds = currentIds.filter(id => id !== numericId);
        
        const newValue = newIds.join(",");
        const payload = {
            settingKey: "archived_asset_ids",
            settingValue: newValue,
            description: "Stored list of archived asset IDs"
        };
        
        const id = setting.id || setting.settingId;
        await updateSetting(id, payload);
        return true;
    } catch (e) {
        console.error("Error restoring asset:", e);
        return false;
    }
};
