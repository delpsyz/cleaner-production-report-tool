// 清洁生产报告编制工具 - 主应用脚本

// 全局数据存储
let appData = {
    enterprise: {},
    production: {
        equipment: [],
        materials: []
    },
    resources: {},
    pollution: {
        wastewater: [],
        wasteGas: [],
        generalWaste: [],
        hazardousWaste: []
    },
    solutions: []
};

// 图表实例
let charts = {};

// 初始化应用
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initDataPersistence();
    initAutoCalculation();
    setDefaultDates();
    updateOverview();
});

// 设置默认日期
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('reportDate').value = today;
}

// 初始化导航
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            showSection(section);
        });
    });
}

// 显示指定页面
function showSection(sectionId) {
    // 更新导航状态
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === sectionId) {
            item.classList.add('active');
        }
    });

    // 显示对应内容
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');

    // 如果是数据分析页面，更新图表
    if (sectionId === 'analysis') {
        updateCharts();
    }

    // 更新概览
    if (sectionId === 'overview') {
        updateOverview();
    }

    // 滚动到顶部
    window.scrollTo(0, 0);
}

// 初始化数据持久化
function initDataPersistence() {
    // 保存数据按钮
    document.getElementById('saveData').addEventListener('click', saveAllData);
    
    // 加载数据按钮
    document.getElementById('loadData').addEventListener('click', function() {
        document.getElementById('fileInput').click();
    });
    
    // 文件选择
    document.getElementById('fileInput').addEventListener('change', loadDataFromFile);
}

// 保存所有数据
function saveAllData() {
    collectAllData();
    const dataStr = JSON.stringify(appData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `清洁生产数据_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('数据已保存到文件');
}

// 从文件加载数据
function loadDataFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const loadedData = JSON.parse(e.target.result);
            appData = loadedData;
            populateAllFields();
            updateOverview();
            showNotification('数据加载成功');
        } catch (error) {
            alert('文件格式错误，无法加载数据');
        }
    };
    reader.readAsText(file);
}

// 收集所有数据
function collectAllData() {
    collectEnterpriseData();
    collectProductionData();
    collectResourcesData();
    collectPollutionData();
    // 方案数据在添加时已保存
}

// 填充所有字段
function populateAllFields() {
    populateEnterpriseFields();
    populateProductionFields();
    populateResourcesFields();
    populatePollutionFields();
    populateSolutionsFields();
}

// ==================== 企业信息模块 ====================

function saveEnterpriseInfo() {
    collectEnterpriseData();
    updateOverview();
    showNotification('企业信息已保存');
}

function collectEnterpriseData() {
    appData.enterprise = {
        companyName: document.getElementById('companyName').value,
        creditCode: document.getElementById('creditCode').value,
        industryType: document.getElementById('industryType').value,
        companyScale: document.getElementById('companyScale').value,
        establishDate: document.getElementById('establishDate').value,
        employeeCount: document.getElementById('employeeCount').value,
        companyAddress: document.getElementById('companyAddress').value,
        mainProducts: document.getElementById('mainProducts').value,
        designCapacity: document.getElementById('designCapacity').value,
        annualOutput: document.getElementById('annualOutput').value,
        mainMaterials: document.getElementById('mainMaterials').value,
        auditType: document.getElementById('auditType').value,
        baseYear: document.getElementById('baseYear').value,
        auditStartDate: document.getElementById('auditStartDate').value,
        auditEndDate: document.getElementById('auditEndDate').value,
        auditOrganization: document.getElementById('auditOrganization').value,
        contactName: document.getElementById('contactName').value,
        contactPhone: document.getElementById('contactPhone').value,
        contactEmail: document.getElementById('contactEmail').value
    };
}

function populateEnterpriseFields() {
    if (!appData.enterprise) return;
    const e = appData.enterprise;
    document.getElementById('companyName').value = e.companyName || '';
    document.getElementById('creditCode').value = e.creditCode || '';
    document.getElementById('industryType').value = e.industryType || '';
    document.getElementById('companyScale').value = e.companyScale || '';
    document.getElementById('establishDate').value = e.establishDate || '';
    document.getElementById('employeeCount').value = e.employeeCount || '';
    document.getElementById('companyAddress').value = e.companyAddress || '';
    document.getElementById('mainProducts').value = e.mainProducts || '';
    document.getElementById('designCapacity').value = e.designCapacity || '';
    document.getElementById('annualOutput').value = e.annualOutput || '';
    document.getElementById('mainMaterials').value = e.mainMaterials || '';
    document.getElementById('auditType').value = e.auditType || '';
    document.getElementById('baseYear').value = e.baseYear || '';
    document.getElementById('auditStartDate').value = e.auditStartDate || '';
    document.getElementById('auditEndDate').value = e.auditEndDate || '';
    document.getElementById('auditOrganization').value = e.auditOrganization || '';
    document.getElementById('contactName').value = e.contactName || '';
    document.getElementById('contactPhone').value = e.contactPhone || '';
    document.getElementById('contactEmail').value = e.contactEmail || '';
}

// ==================== 生产工艺模块 ====================

function saveProductionInfo() {
    collectProductionData();
    updateOverview();
    showNotification('生产信息已保存');
}

function collectProductionData() {
    // 收集设备信息
    const equipmentRows = document.querySelectorAll('#equipmentTable tbody tr');
    appData.production.equipment = [];
    equipmentRows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        if (inputs[0].value) {
            appData.production.equipment.push({
                name: inputs[0].value,
                model: inputs[1].value,
                quantity: inputs[2].value,
                power: inputs[3].value
            });
        }
    });

    // 收集工艺流程描述
    appData.production.processDescription = document.getElementById('processDescription').value;
    appData.production.processFlowChart = document.getElementById('processFlowChart').value;

    // 收集原辅材料
    const materialRows = document.querySelectorAll('#materialTable tbody tr');
    appData.production.materials = [];
    materialRows.forEach(row => {
        const inputs = row.querySelectorAll('input, select');
        if (inputs[0].value) {
            appData.production.materials.push({
                name: inputs[0].value,
                specification: inputs[1].value,
                consumption: inputs[2].value,
                unit: inputs[3].value
            });
        }
    });
}

function populateProductionFields() {
    if (!appData.production) return;
    
    // 填充设备表格
    if (appData.production.equipment && appData.production.equipment.length > 0) {
        const tbody = document.querySelector('#equipmentTable tbody');
        tbody.innerHTML = '';
        appData.production.equipment.forEach((eq, index) => {
            addEquipmentRowWithData(eq, index + 1);
        });
    }

    // 填充工艺流程
    document.getElementById('processDescription').value = appData.production.processDescription || '';
    document.getElementById('processFlowChart').value = appData.production.processFlowChart || '';

    // 填充材料表格
    if (appData.production.materials && appData.production.materials.length > 0) {
        const tbody = document.querySelector('#materialTable tbody');
        tbody.innerHTML = '';
        appData.production.materials.forEach((mat, index) => {
            addMaterialRowWithData(mat, index + 1);
        });
    }
}

function addEquipmentRow() {
    const tbody = document.querySelector('#equipmentTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="设备名称"></td>
        <td><input type="text" placeholder="规格型号"></td>
        <td><input type="number" placeholder="数量"></td>
        <td><input type="number" placeholder="功率" step="0.1"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addEquipmentRowWithData(data, index) {
    const tbody = document.querySelector('#equipmentTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.name || ''}" placeholder="设备名称"></td>
        <td><input type="text" value="${data.model || ''}" placeholder="规格型号"></td>
        <td><input type="number" value="${data.quantity || ''}" placeholder="数量"></td>
        <td><input type="number" value="${data.power || ''}" placeholder="功率" step="0.1"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addMaterialRow() {
    const tbody = document.querySelector('#materialTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="材料名称"></td>
        <td><input type="text" placeholder="规格"></td>
        <td><input type="number" placeholder="年消耗量" step="0.01"></td>
        <td>
            <select>
                <option value="t">吨</option>
                <option value="kg">千克</option>
                <option value="m3">立方米</option>
                <option value="L">升</option>
            </select>
        </td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addMaterialRowWithData(data, index) {
    const tbody = document.querySelector('#materialTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.name || ''}" placeholder="材料名称"></td>
        <td><input type="text" value="${data.specification || ''}" placeholder="规格"></td>
        <td><input type="number" value="${data.consumption || ''}" placeholder="年消耗量" step="0.01"></td>
        <td>
            <select>
                <option value="t" ${data.unit === 't' ? 'selected' : ''}>吨</option>
                <option value="kg" ${data.unit === 'kg' ? 'selected' : ''}>千克</option>
                <option value="m3" ${data.unit === 'm3' ? 'selected' : ''}>立方米</option>
                <option value="L" ${data.unit === 'L' ? 'selected' : ''}>升</option>
            </select>
        </td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

// ==================== 资源消耗模块 ====================

function initAutoCalculation() {
    // 水重复利用率自动计算
    const waterInputs = ['freshWater', 'recycledWater'];
    waterInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', calculateWaterRecycleRate);
        }
    });

    // 综合能耗自动计算
    const energyInputs = ['electricityConsumption', 'coalConsumption', 'coalHeatValue', 'gasConsumption'];
    energyInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', calculateTotalEnergy);
        }
    });
}

function calculateWaterRecycleRate() {
    const freshWater = parseFloat(document.getElementById('freshWater').value) || 0;
    const recycledWater = parseFloat(document.getElementById('recycledWater').value) || 0;
    
    if (freshWater + recycledWater > 0) {
        const rate = (recycledWater / (freshWater + recycledWater) * 100).toFixed(2);
        document.getElementById('waterRecycleRate').value = rate;
    } else {
        document.getElementById('waterRecycleRate').value = '';
    }
}

function calculateTotalEnergy() {
    // 电力折标煤：1万kWh = 1.229吨标煤
    const electricity = parseFloat(document.getElementById('electricityConsumption').value) || 0;
    const electricityCoal = electricity * 1.229;

    // 煤炭折标煤
    const coal = parseFloat(document.getElementById('coalConsumption').value) || 0;
    const coalHeatValue = parseFloat(document.getElementById('coalHeatValue').value) || 20900;
    const coalCoal = coal * coalHeatValue / 29307; // 29307 kJ/kg 为标准煤热值

    // 天然气折标煤：1立方米 = 0.00133吨标煤
    const gas = parseFloat(document.getElementById('gasConsumption').value) || 0;
    const gasCoal = gas * 0.00133;

    const total = electricityCoal + coalCoal + gasCoal;
    document.getElementById('totalEnergy').value = total.toFixed(2);

    // 计算单位产品综合能耗
    const designCapacity = document.getElementById('designCapacity').value;
    if (designCapacity && total > 0) {
        // 假设产能单位是吨/年
        const capacity = parseFloat(designCapacity.replace(/[^0-9.]/g, ''));
        if (capacity > 0) {
            const unitEnergy = (total / capacity).toFixed(3);
            document.getElementById('unitEnergyConsumption').value = unitEnergy + ' 吨标煤/吨产品';
        }
    }
}

function saveResourcesInfo() {
    collectResourcesData();
    updateOverview();
    showNotification('资源消耗信息已保存');
}

function collectResourcesData() {
    appData.resources = {
        totalWater: document.getElementById('totalWater').value,
        freshWater: document.getElementById('freshWater').value,
        recycledWater: document.getElementById('recycledWater').value,
        waterRecycleRate: document.getElementById('waterRecycleRate').value,
        wastewaterDischarge: document.getElementById('wastewaterDischarge').value,
        reclaimedWater: document.getElementById('reclaimedWater').value,
        electricityConsumption: document.getElementById('electricityConsumption').value,
        unitElectricity: document.getElementById('unitElectricity').value,
        coalConsumption: document.getElementById('coalConsumption').value,
        coalHeatValue: document.getElementById('coalHeatValue').value,
        gasConsumption: document.getElementById('gasConsumption').value,
        unitGasConsumption: document.getElementById('unitGasConsumption').value,
        totalEnergy: document.getElementById('totalEnergy').value,
        unitEnergyConsumption: document.getElementById('unitEnergyConsumption').value
    };

    // 收集其他能源
    const energyRows = document.querySelectorAll('#energyTable tbody tr');
    appData.resources.otherEnergy = [];
    energyRows.forEach(row => {
        const inputs = row.querySelectorAll('input, select');
        if (inputs[0].value) {
            appData.resources.otherEnergy.push({
                type: inputs[0].value,
                consumption: inputs[1].value,
                unit: inputs[2].value,
                coefficient: inputs[3].value
            });
        }
    });
}

function populateResourcesFields() {
    if (!appData.resources) return;
    const r = appData.resources;
    document.getElementById('totalWater').value = r.totalWater || '';
    document.getElementById('freshWater').value = r.freshWater || '';
    document.getElementById('recycledWater').value = r.recycledWater || '';
    document.getElementById('waterRecycleRate').value = r.waterRecycleRate || '';
    document.getElementById('wastewaterDischarge').value = r.wastewaterDischarge || '';
    document.getElementById('reclaimedWater').value = r.reclaimedWater || '';
    document.getElementById('electricityConsumption').value = r.electricityConsumption || '';
    document.getElementById('unitElectricity').value = r.unitElectricity || '';
    document.getElementById('coalConsumption').value = r.coalConsumption || '';
    document.getElementById('coalHeatValue').value = r.coalHeatValue || '';
    document.getElementById('gasConsumption').value = r.gasConsumption || '';
    document.getElementById('unitGasConsumption').value = r.unitGasConsumption || '';
    document.getElementById('totalEnergy').value = r.totalEnergy || '';
    document.getElementById('unitEnergyConsumption').value = r.unitEnergyConsumption || '';

    // 填充其他能源
    if (r.otherEnergy && r.otherEnergy.length > 0) {
        const tbody = document.querySelector('#energyTable tbody');
        tbody.innerHTML = '';
        r.otherEnergy.forEach((en, index) => {
            addEnergyRowWithData(en, index + 1);
        });
    }
}

function addEnergyRow() {
    const tbody = document.querySelector('#energyTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="如：柴油"></td>
        <td><input type="number" placeholder="年消耗量" step="0.01"></td>
        <td>
            <select>
                <option value="t">吨</option>
                <option value="L">升</option>
                <option value="m3">立方米</option>
            </select>
        </td>
        <td><input type="number" placeholder="折标煤系数" step="0.0001"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addEnergyRowWithData(data, index) {
    const tbody = document.querySelector('#energyTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.type || ''}" placeholder="如：柴油"></td>
        <td><input type="number" value="${data.consumption || ''}" placeholder="年消耗量" step="0.01"></td>
        <td>
            <select>
                <option value="t" ${data.unit === 't' ? 'selected' : ''}>吨</option>
                <option value="L" ${data.unit === 'L' ? 'selected' : ''}>升</option>
                <option value="m3" ${data.unit === 'm3' ? 'selected' : ''}>立方米</option>
            </select>
        </td>
        <td><input type="number" value="${data.coefficient || ''}" placeholder="折标煤系数" step="0.0001"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

// ==================== 污染物排放模块 ====================

function savePollutionInfo() {
    collectPollutionData();
    updateOverview();
    showNotification('污染物排放信息已保存');
}

function collectPollutionData() {
    appData.pollution.waterAmount = document.getElementById('wastewaterAmount').value;
    appData.pollution.waterFacility = document.getElementById('wastewaterFacility').value;
    appData.pollution.emissionMethod = document.getElementById('emissionMethod').value;
    appData.pollution.gasFacility = document.getElementById('wasteGasFacility').value;

    // 收集废水污染物
    const wastewaterRows = document.querySelectorAll('#wastewaterPollutantTable tbody tr');
    appData.pollution.wastewater = [];
    wastewaterRows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        if (inputs[0].value) {
            appData.pollution.wastewater.push({
                name: inputs[0].value,
                generateConcentration: inputs[1].value,
                dischargeConcentration: inputs[2].value,
                emission: inputs[3].value
            });
        }
    });

    // 收集废气污染物
    const wasteGasRows = document.querySelectorAll('#wasteGasPollutantTable tbody tr');
    appData.pollution.wasteGas = [];
    wasteGasRows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        if (inputs[0].value) {
            appData.pollution.wasteGas.push({
                name: inputs[0].value,
                generateAmount: inputs[1].value,
                emission: inputs[2].value,
                removalRate: inputs[3].value
            });
        }
    });

    // 收集一般固废
    const generalWasteRows = document.querySelectorAll('#generalWasteTable tbody tr');
    appData.pollution.generalWaste = [];
    generalWasteRows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        if (inputs[0].value) {
            appData.pollution.generalWaste.push({
                name: inputs[0].value,
                generateAmount: inputs[1].value,
                disposalMethod: inputs[2].value,
                disposalAmount: inputs[3].value
            });
        }
    });

    // 收集危险废物
    const hazardousWasteRows = document.querySelectorAll('#hazardousWasteTable tbody tr');
    appData.pollution.hazardousWaste = [];
    hazardousWasteRows.forEach(row => {
        const inputs = row.querySelectorAll('input');
        if (inputs[0].value) {
            appData.pollution.hazardousWaste.push({
                name: inputs[0].value,
                code: inputs[1].value,
                generateAmount: inputs[2].value,
                disposalMethod: inputs[3].value
            });
        }
    });
}

function populatePollutionFields() {
    if (!appData.pollution) return;
    const p = appData.pollution;
    document.getElementById('wastewaterAmount').value = p.waterAmount || '';
    document.getElementById('wastewaterFacility').value = p.waterFacility || '';
    document.getElementById('emissionMethod').value = p.emissionMethod || '';
    document.getElementById('wasteGasFacility').value = p.gasFacility || '';

    // 填充废水污染物
    if (p.wastewater && p.wastewater.length > 0) {
        const tbody = document.querySelector('#wastewaterPollutantTable tbody');
        tbody.innerHTML = '';
        p.wastewater.forEach((item, index) => {
            addWastewaterPollutantRowWithData(item, index + 1);
        });
    }

    // 填充废气污染物
    if (p.wasteGas && p.wasteGas.length > 0) {
        const tbody = document.querySelector('#wasteGasPollutantTable tbody');
        tbody.innerHTML = '';
        p.wasteGas.forEach((item, index) => {
            addWasteGasPollutantRowWithData(item, index + 1);
        });
    }

    // 填充一般固废
    if (p.generalWaste && p.generalWaste.length > 0) {
        const tbody = document.querySelector('#generalWasteTable tbody');
        tbody.innerHTML = '';
        p.generalWaste.forEach((item, index) => {
            addGeneralWasteRowWithData(item, index + 1);
        });
    }

    // 填充危险废物
    if (p.hazardousWaste && p.hazardousWaste.length > 0) {
        const tbody = document.querySelector('#hazardousWasteTable tbody');
        tbody.innerHTML = '';
        p.hazardousWaste.forEach((item, index) => {
            addHazardousWasteRowWithData(item, index + 1);
        });
    }
}

function addWastewaterPollutantRow() {
    const tbody = document.querySelector('#wastewaterPollutantTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="如：COD"></td>
        <td><input type="number" placeholder="产生浓度" step="0.01"></td>
        <td><input type="number" placeholder="排放浓度" step="0.01"></td>
        <td><input type="number" placeholder="排放量" step="0.001"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addWastewaterPollutantRowWithData(data, index) {
    const tbody = document.querySelector('#wastewaterPollutantTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.name || ''}" placeholder="如：COD"></td>
        <td><input type="number" value="${data.generateConcentration || ''}" placeholder="产生浓度" step="0.01"></td>
        <td><input type="number" value="${data.dischargeConcentration || ''}" placeholder="排放浓度" step="0.01"></td>
        <td><input type="number" value="${data.emission || ''}" placeholder="排放量" step="0.001"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addWasteGasPollutantRow() {
    const tbody = document.querySelector('#wasteGasPollutantTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="如：VOCs"></td>
        <td><input type="number" placeholder="产生量" step="0.01"></td>
        <td><input type="number" placeholder="排放量" step="0.01"></td>
        <td><input type="number" placeholder="去除效率" step="0.1"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addWasteGasPollutantRowWithData(data, index) {
    const tbody = document.querySelector('#wasteGasPollutantTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.name || ''}" placeholder="如：VOCs"></td>
        <td><input type="number" value="${data.generateAmount || ''}" placeholder="产生量" step="0.01"></td>
        <td><input type="number" value="${data.emission || ''}" placeholder="排放量" step="0.01"></td>
        <td><input type="number" value="${data.removalRate || ''}" placeholder="去除效率" step="0.1"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addGeneralWasteRow() {
    const tbody = document.querySelector('#generalWasteTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="废物名称"></td>
        <td><input type="number" placeholder="产生量" step="0.01"></td>
        <td><input type="text" placeholder="如：回收利用"></td>
        <td><input type="number" placeholder="处置量" step="0.01"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addGeneralWasteRowWithData(data, index) {
    const tbody = document.querySelector('#generalWasteTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.name || ''}" placeholder="废物名称"></td>
        <td><input type="number" value="${data.generateAmount || ''}" placeholder="产生量" step="0.01"></td>
        <td><input type="text" value="${data.disposalMethod || ''}" placeholder="如：回收利用"></td>
        <td><input type="number" value="${data.disposalAmount || ''}" placeholder="处置量" step="0.01"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addHazardousWasteRow() {
    const tbody = document.querySelector('#hazardousWasteTable tbody');
    const rowCount = tbody.children.length + 1;
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" placeholder="废物名称"></td>
        <td><input type="text" placeholder="如：HW08"></td>
        <td><input type="number" placeholder="产生量" step="0.01"></td>
        <td><input type="text" placeholder="如：委托处置"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

function addHazardousWasteRowWithData(data, index) {
    const tbody = document.querySelector('#hazardousWasteTable tbody');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${index}</td>
        <td><input type="text" value="${data.name || ''}" placeholder="废物名称"></td>
        <td><input type="text" value="${data.code || ''}" placeholder="如：HW08"></td>
        <td><input type="number" value="${data.generateAmount || ''}" placeholder="产生量" step="0.01"></td>
        <td><input type="text" value="${data.disposalMethod || ''}" placeholder="如：委托处置"></td>
        <td><button class="btn-delete" onclick="deleteRow(this)">删除</button></td>
    `;
    tbody.appendChild(row);
}

// ==================== 清洁生产方案模块 ====================

function addSolution() {
    const solution = {
        name: document.getElementById('solutionName').value,
        type: document.getElementById('solutionType').value,
        description: document.getElementById('solutionDescription').value,
        section: document.getElementById('solutionSection').value,
        investment: parseFloat(document.getElementById('solutionInvestment').value) || 0,
        energySaving: parseFloat(document.getElementById('solutionEnergySaving').value) || 0,
        waterSaving: parseFloat(document.getElementById('solutionWaterSaving').value) || 0,
        pollutionReduction: parseFloat(document.getElementById('solutionPollutionReduction').value) || 0,
        benefit: parseFloat(document.getElementById('solutionBenefit').value) || 0,
        technicalFeasibility: document.getElementById('technicalFeasibility').value,
        economicFeasibility: document.getElementById('economicFeasibility').value
    };

    if (!solution.name || !solution.type) {
        alert('请填写方案名称和类型');
        return;
    }

    appData.solutions.push(solution);
    updateSolutionsTable();
    updateSolutionsSummary();
    clearSolutionForm();
    showNotification('方案已添加');
}

function updateSolutionsTable() {
    const tbody = document.querySelector('#solutionsTable tbody');
    tbody.innerHTML = '';

    appData.solutions.forEach((sol, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${sol.name}</td>
            <td>${sol.type === 'key' ? '重点方案' : '一般方案'}</td>
            <td>${sol.investment.toFixed(2)}</td>
            <td>${sol.energySaving.toFixed(2)}</td>
            <td>${sol.benefit.toFixed(2)}</td>
            <td><button class="btn-delete" onclick="deleteSolution(${index})">删除</button></td>
        `;
        tbody.appendChild(row);
    });
}

function updateSolutionsSummary() {
    const total = appData.solutions.length;
    const key = appData.solutions.filter(s => s.type === 'key').length;
    const general = appData.solutions.filter(s => s.type === 'general').length;
    const totalInvestment = appData.solutions.reduce((sum, s) => sum + s.investment, 0);
    const totalEnergySaving = appData.solutions.reduce((sum, s) => sum + s.energySaving, 0);
    const totalBenefit = appData.solutions.reduce((sum, s) => sum + s.benefit, 0);

    document.getElementById('totalSolutions').textContent = total;
    document.getElementById('keySolutions').textContent = key;
    document.getElementById('generalSolutions').textContent = general;
    document.getElementById('totalInvestment').textContent = totalInvestment.toFixed(2) + ' 万元';
    document.getElementById('totalEnergySaving').textContent = totalEnergySaving.toFixed(2) + ' 吨标煤';
    document.getElementById('totalBenefit').textContent = totalBenefit.toFixed(2) + ' 万元/年';
}

function deleteSolution(index) {
    if (confirm('确定要删除这个方案吗？')) {
        appData.solutions.splice(index, 1);
        updateSolutionsTable();
        updateSolutionsSummary();
    }
}

function clearSolutionForm() {
    document.getElementById('solutionName').value = '';
    document.getElementById('solutionType').value = '';
    document.getElementById('solutionDescription').value = '';
    document.getElementById('solutionSection').value = '';
    document.getElementById('solutionInvestment').value = '';
    document.getElementById('solutionEnergySaving').value = '';
    document.getElementById('solutionWaterSaving').value = '';
    document.getElementById('solutionPollutionReduction').value = '';
    document.getElementById('solutionBenefit').value = '';
    document.getElementById('technicalFeasibility').value = '';
    document.getElementById('economicFeasibility').value = '';
}

function saveSolutionsInfo() {
    updateOverview();
    showNotification('方案信息已保存');
}

function populateSolutionsFields() {
    if (appData.solutions && appData.solutions.length > 0) {
        updateSolutionsTable();
        updateSolutionsSummary();
    }
}

// ==================== 通用表格操作 ====================

function deleteRow(btn) {
    const row = btn.closest('tr');
    const tbody = row.parentElement;
    row.remove();
    
    // 重新编号
    Array.from(tbody.children).forEach((tr, index) => {
        tr.cells[0].textContent = index + 1;
    });
}

// ==================== 概览更新 ====================

function updateOverview() {
    collectAllData();

    // 检查各模块完成度
    const enterpriseComplete = checkEnterpriseComplete();
    const productionComplete = checkProductionComplete();
    const resourcesComplete = checkResourcesComplete();
    const pollutionComplete = checkPollutionComplete();
    const solutionsComplete = appData.solutions.length > 0;

    // 更新进度条
    updateProgress('enterprise', enterpriseComplete ? 100 : 0, enterpriseComplete ? '已完成' : '未填写');
    updateProgress('production', productionComplete ? 100 : 0, productionComplete ? '已完成' : '未填写');
    updateProgress('resources', resourcesComplete ? 100 : 0, resourcesComplete ? '已完成' : '未填写');
    updateProgress('pollution', pollutionComplete ? 100 : 0, pollutionComplete ? '已完成' : '未填写');
    updateProgress('solutions', solutionsComplete ? 100 : 0, solutionsComplete ? `已录入${appData.solutions.length}个方案` : '未填写');
}

function updateProgress(section, percentage, status) {
    const progressBar = document.getElementById(section + 'Progress');
    const statusText = document.getElementById(section + 'Status');
    if (progressBar) progressBar.style.width = percentage + '%';
    if (statusText) statusText.textContent = status;
}

function checkEnterpriseComplete() {
    const e = appData.enterprise;
    return e && e.companyName && e.industryType && e.companyAddress && e.auditType && e.baseYear;
}

function checkProductionComplete() {
    return appData.production && 
           (appData.production.equipment.length > 0 || appData.production.processDescription);
}

function checkResourcesComplete() {
    const r = appData.resources;
    return r && (r.totalWater || r.electricityConsumption);
}

function checkPollutionComplete() {
    const p = appData.pollution;
    return p && (p.wastewater.length > 0 || p.wasteGas.length > 0 || p.hazardousWaste.length > 0);
}

// ==================== 数据分析与图表 ====================

function updateCharts() {
    collectAllData();
    drawResourceChart();
    drawEnergyChart();
    drawPollutionChart();
    drawSolutionChart();
    updateMetrics();
}

function drawResourceChart() {
    const ctx = document.getElementById('resourceChart');
    if (!ctx) return;

    const r = appData.resources;
    if (!r || (!r.freshWater && !r.recycledWater)) {
        ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    if (charts.resource) charts.resource.destroy();

    charts.resource = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['新鲜水', '循环水', '中水回用'],
            datasets: [{
                label: '水量（吨）',
                data: [
                    parseFloat(r.freshWater) || 0,
                    parseFloat(r.recycledWater) || 0,
                    parseFloat(r.reclaimedWater) || 0
                ],
                backgroundColor: ['#3498db', '#2ecc71', '#9b59b6']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: '水资源消耗分析'
                }
            }
        }
    });
}

function drawEnergyChart() {
    const ctx = document.getElementById('energyChart');
    if (!ctx) return;

    const r = appData.resources;
    if (!r || (!r.electricityConsumption && !r.coalConsumption && !r.gasConsumption)) {
        ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    if (charts.energy) charts.energy.destroy();

    // 计算各能源折标煤
    const electricity = (parseFloat(r.electricityConsumption) || 0) * 1.229;
    const coal = (parseFloat(r.coalConsumption) || 0) * 
                 ((parseFloat(r.coalHeatValue) || 20900) / 29307);
    const gas = (parseFloat(r.gasConsumption) || 0) * 0.00133;

    charts.energy = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['电力', '煤炭', '天然气'],
            datasets: [{
                data: [electricity, coal, gas],
                backgroundColor: ['#f39c12', '#e74c3c', '#3498db']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: '能源结构分析（吨标煤）'
                }
            }
        }
    });
}

function drawPollutionChart() {
    const ctx = document.getElementById('pollutionChart');
    if (!ctx) return;

    const p = appData.pollution;
    if (!p || (p.wastewater.length === 0 && p.wasteGas.length === 0)) {
        ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    if (charts.pollution) charts.pollution.destroy();

    const labels = [];
    const data = [];

    p.wastewater.forEach(item => {
        if (item.emission) {
            labels.push(item.name + '(废水)');
            data.push(parseFloat(item.emission) || 0);
        }
    });

    p.wasteGas.forEach(item => {
        if (item.emission) {
            labels.push(item.name + '(废气)');
            data.push(parseFloat(item.emission) || 0);
        }
    });

    charts.pollution = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '排放量（吨/年）',
                data: data,
                backgroundColor: '#e74c3c'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: '主要污染物排放分析'
                }
            }
        }
    });
}

function drawSolutionChart() {
    const ctx = document.getElementById('solutionChart');
    if (!ctx) return;

    if (appData.solutions.length === 0) {
        ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    if (charts.solution) charts.solution.destroy();

    const labels = appData.solutions.map(s => s.name.substring(0, 10) + '...');
    const investments = appData.solutions.map(s => s.investment);
    const benefits = appData.solutions.map(s => s.benefit);

    charts.solution = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '投资（万元）',
                    data: investments,
                    backgroundColor: '#e74c3c'
                },
                {
                    label: '年效益（万元）',
                    data: benefits,
                    backgroundColor: '#2ecc71'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: '清洁生产方案投资与效益对比'
                }
            }
        }
    });
}

function updateMetrics() {
    const r = appData.resources;
    if (r) {
        document.getElementById('metricUnitEnergy').textContent = r.unitEnergyConsumption || '-';
        document.getElementById('metricWaterRecycle').textContent = r.waterRecycleRate ? r.waterRecycleRate + '%' : '-';
    }

    // 计算投资回收期
    if (appData.solutions.length > 0) {
        const totalInvestment = appData.solutions.reduce((sum, s) => sum + s.investment, 0);
        const totalBenefit = appData.solutions.reduce((sum, s) => sum + s.benefit, 0);
        if (totalBenefit > 0) {
            const payback = (totalInvestment / totalBenefit).toFixed(2);
            document.getElementById('metricPayback').textContent = payback + ' 年';
        }
    }
}

// ==================== 报告生成 ====================

function checkDataCompleteness() {
    collectAllData();

    const checks = [
        { id: 'enterprise', check: checkEnterpriseComplete() },
        { id: 'production', check: checkProductionComplete() },
        { id: 'resources', check: checkResourcesComplete() },
        { id: 'pollution', check: checkPollutionComplete() },
        { id: 'solutions', check: appData.solutions.length > 0 }
    ];

    checks.forEach(item => {
        const element = document.querySelector(`.check-item[data-section="${item.id}"]`);
        if (element) {
            if (item.check) {
                element.classList.add('complete');
                element.querySelector('.check-icon').textContent = '✅';
                element.querySelector('.check-status').textContent = '已完成';
            } else {
                element.classList.remove('complete');
                element.querySelector('.check-icon').textContent = '⭕';
                element.querySelector('.check-status').textContent = '未填写';
            }
        }
    });
}

function generateReportPreview() {
    collectAllData();
    
    const preview = document.getElementById('reportPreview');
    const section = document.getElementById('previewSection');
    
    let content = generateReportContent();
    preview.textContent = content;
    section.style.display = 'block';
}

function generateReportContent() {
    const e = appData.enterprise || {};
    const r = appData.resources || {};
    
    let content = `${e.companyName || 'XXX企业'}清洁生产审核报告\n`;
    content += `========================================\n\n`;
    
    content += `一、企业基本情况\n`;
    content += `----------------\n`;
    content += `企业名称：${e.companyName || ''}\n`;
    content += `所属行业：${e.industryType || ''}\n`;
    content += `企业规模：${e.companyScale || ''}\n`;
    content += `主要产品：${e.mainProducts || ''}\n`;
    content += `设计产能：${e.designCapacity || ''}\n`;
    content += `审核类型：${e.auditType === 'mandatory' ? '强制性审核' : '自愿性审核'}\n`;
    content += `审核基准年：${e.baseYear || ''}\n\n`;

    content += `二、资源能源消耗\n`;
    content += `----------------\n`;
    content += `年用水总量：${r.totalWater || ''} 吨\n`;
    content += `新鲜水用量：${r.freshWater || ''} 吨\n`;
    content += `水重复利用率：${r.waterRecycleRate || ''} %\n`;
    content += `年用电量：${r.electricityConsumption || ''} 万kWh\n`;
    content += `综合能耗：${r.totalEnergy || ''} 吨标煤\n`;
    content += `单位产品综合能耗：${r.unitEnergyConsumption || ''}\n\n`;

    content += `三、清洁生产方案\n`;
    content += `----------------\n`;
    content += `方案总数：${appData.solutions.length} 个\n`;
    content += `重点方案：${appData.solutions.filter(s => s.type === 'key').length} 个\n`;
    content += `一般方案：${appData.solutions.filter(s => s.type === 'general').length} 个\n`;
    const totalInvestment = appData.solutions.reduce((sum, s) => sum + s.investment, 0);
    const totalBenefit = appData.solutions.reduce((sum, s) => sum + s.benefit, 0);
    content += `总投资：${totalInvestment.toFixed(2)} 万元\n`;
    content += `年经济效益：${totalBenefit.toFixed(2)} 万元\n\n`;

    content += `四、方案明细\n`;
    content += `----------------\n`;
    appData.solutions.forEach((sol, index) => {
        content += `${index + 1}. ${sol.name}\n`;
        content += `   类型：${sol.type === 'key' ? '重点方案' : '一般方案'}\n`;
        content += `   投资：${sol.investment} 万元\n`;
        content += `   年效益：${sol.benefit} 万元\n`;
        content += `   节能量：${sol.energySaving} 吨标煤\n\n`;
    });

    return content;
}

async function generateReport() {
    collectAllData();

    // 检查数据完整性
    if (!checkEnterpriseComplete()) {
        alert('请完善企业基本信息后再生成报告');
        return;
    }

    const e = appData.enterprise;
    const r = appData.resources;
    const p = appData.production;
    const pol = appData.pollution;

    try {
        // 创建Word文档
        const doc = new docx.Document({
            styles: {
                default: {
                    document: {
                        run: {
                            font: {
                                ascii: "Arial",
                                hAnsi: "Arial",
                                eastAsia: "Microsoft YaHei"
                            },
                            size: 24
                        }
                    }
                },
                paragraphStyles: [
                    {
                        id: "Heading1",
                        name: "Heading 1",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            size: 32,
                            bold: true,
                            font: { ascii: "Arial", hAnsi: "Arial", eastAsia: "Microsoft YaHei" }
                        },
                        paragraph: { spacing: { before: 240, after: 240 } }
                    },
                    {
                        id: "Heading2",
                        name: "Heading 2",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            size: 28,
                            bold: true,
                            font: { ascii: "Arial", hAnsi: "Arial", eastAsia: "Microsoft YaHei" }
                        },
                        paragraph: { spacing: { before: 180, after: 180 } }
                    }
                ]
            },
            sections: [{
                properties: {
                    page: {
                        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
                    }
                },
                children: [
                    // 标题
                    new docx.Paragraph({
                        text: `${e.companyName || 'XXX企业'}清洁生产审核报告`,
                        heading: docx.HeadingLevel.HEADING_1,
                        alignment: docx.AlignmentType.CENTER
                    }),
                    new docx.Paragraph({ text: "" }),
                    
                    // 一、企业基本情况
                    new docx.Paragraph({
                        text: "一、企业基本情况",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: `企业名称：${e.companyName || ''}` }),
                    new docx.Paragraph({ text: `统一社会信用代码：${e.creditCode || ''}` }),
                    new docx.Paragraph({ text: `所属行业：${getIndustryName(e.industryType) || ''}` }),
                    new docx.Paragraph({ text: `企业规模：${getScaleName(e.companyScale) || ''}` }),
                    new docx.Paragraph({ text: `企业地址：${e.companyAddress || ''}` }),
                    new docx.Paragraph({ text: `主要产品：${e.mainProducts || ''}` }),
                    new docx.Paragraph({ text: `设计产能：${e.designCapacity || ''}` }),
                    new docx.Paragraph({ text: `年生产总值：${e.annualOutput || ''} 万元` }),
                    new docx.Paragraph({ text: `员工人数：${e.employeeCount || ''} 人` }),
                    new docx.Paragraph({ text: "" }),
                    
                    // 审核信息
                    new docx.Paragraph({
                        text: "审核信息",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: `审核类型：${e.auditType === 'mandatory' ? '强制性审核' : '自愿性审核'}` }),
                    new docx.Paragraph({ text: `审核基准年：${e.baseYear || ''}` }),
                    new docx.Paragraph({ text: `审核机构：${e.auditOrganization || ''}` }),
                    new docx.Paragraph({ text: "" }),
                    
                    // 二、生产工艺
                    new docx.Paragraph({
                        text: "二、生产工艺",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: "主要生产设备：" }),
                    createEquipmentTable(p.equipment),
                    new docx.Paragraph({ text: "" }),
                    new docx.Paragraph({ text: "工艺流程描述：" }),
                    new docx.Paragraph({ text: p.processDescription || '' }),
                    new docx.Paragraph({ text: "" }),
                    
                    // 三、资源能源消耗
                    new docx.Paragraph({
                        text: "三、资源能源消耗",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: "水资源消耗：" }),
                    new docx.Paragraph({ text: `  年用水总量：${r.totalWater || ''} 吨` }),
                    new docx.Paragraph({ text: `  新鲜水用量：${r.freshWater || ''} 吨` }),
                    new docx.Paragraph({ text: `  循环水用量：${r.recycledWater || ''} 吨` }),
                    new docx.Paragraph({ text: `  水重复利用率：${r.waterRecycleRate || ''} %` }),
                    new docx.Paragraph({ text: "" }),
                    new docx.Paragraph({ text: "能源消耗：" }),
                    new docx.Paragraph({ text: `  年用电量：${r.electricityConsumption || ''} 万kWh` }),
                    new docx.Paragraph({ text: `  年用煤量：${r.coalConsumption || ''} 吨` }),
                    new docx.Paragraph({ text: `  年用气量：${r.gasConsumption || ''} 立方米` }),
                    new docx.Paragraph({ text: `  综合能耗：${r.totalEnergy || ''} 吨标煤` }),
                    new docx.Paragraph({ text: `  单位产品综合能耗：${r.unitEnergyConsumption || ''}` }),
                    new docx.Paragraph({ text: "" }),
                    
                    // 四、污染物排放
                    new docx.Paragraph({
                        text: "四、污染物排放",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: "废水排放：" }),
                    new docx.Paragraph({ text: `  废水排放量：${pol.waterAmount || ''} 吨/年` }),
                    new docx.Paragraph({ text: `  废水处理设施：${pol.waterFacility || ''}` }),
                    new docx.Paragraph({ text: "" }),
                    new docx.Paragraph({ text: "主要废水污染物：" }),
                    createWastewaterTable(pol.wastewater),
                    new docx.Paragraph({ text: "" }),
                    new docx.Paragraph({ text: "主要废气污染物：" }),
                    createWasteGasTable(pol.wasteGas),
                    new docx.Paragraph({ text: "" }),
                    
                    // 五、清洁生产方案
                    new docx.Paragraph({
                        text: "五、清洁生产方案",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: `方案总数：${appData.solutions.length} 个` }),
                    new docx.Paragraph({ text: `重点方案：${appData.solutions.filter(s => s.type === 'key').length} 个` }),
                    new docx.Paragraph({ text: `一般方案：${appData.solutions.filter(s => s.type === 'general').length} 个` }),
                    new docx.Paragraph({ text: "" }),
                    createSolutionsTable(appData.solutions),
                    new docx.Paragraph({ text: "" }),
                    
                    // 六、结论
                    new docx.Paragraph({
                        text: "六、结论与建议",
                        heading: docx.HeadingLevel.HEADING_2
                    }),
                    new docx.Paragraph({ text: generateConclusion() }),
                ]
            }]
        });

        // 生成并下载文档
        const blob = await docx.Packer.toBlob(doc);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${e.companyName || '企业'}清洁生产审核报告_${e.baseYear || ''}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showNotification('报告生成成功！');
    } catch (error) {
        console.error('生成报告失败:', error);
        alert('生成报告失败，请检查数据是否完整');
    }
}

// 创建设备表格
function createEquipmentTable(equipment) {
    if (!equipment || equipment.length === 0) {
        return new docx.Paragraph({ text: "暂无设备数据" });
    }

    const rows = [
        new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph("序号")] }),
                new docx.TableCell({ children: [new docx.Paragraph("设备名称")] }),
                new docx.TableCell({ children: [new docx.Paragraph("规格型号")] }),
                new docx.TableCell({ children: [new docx.Paragraph("数量")] }),
                new docx.TableCell({ children: [new docx.Paragraph("功率(kW)")] })
            ]
        })
    ];

    equipment.forEach((eq, index) => {
        rows.push(new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph(String(index + 1))] }),
                new docx.TableCell({ children: [new docx.Paragraph(eq.name || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(eq.model || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(eq.quantity || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(eq.power || '')] })
            ]
        }));
    });

    return new docx.Table({ rows });
}

// 创建废水污染物表格
function createWastewaterTable(wastewater) {
    if (!wastewater || wastewater.length === 0) {
        return new docx.Paragraph({ text: "暂无废水污染物数据" });
    }

    const rows = [
        new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph("序号")] }),
                new docx.TableCell({ children: [new docx.Paragraph("污染物")] }),
                new docx.TableCell({ children: [new docx.Paragraph("产生浓度(mg/L)")] }),
                new docx.TableCell({ children: [new docx.Paragraph("排放浓度(mg/L)")] }),
                new docx.TableCell({ children: [new docx.Paragraph("排放量(吨/年)")] })
            ]
        })
    ];

    wastewater.forEach((item, index) => {
        rows.push(new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph(String(index + 1))] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.name || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.generateConcentration || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.dischargeConcentration || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.emission || '')] })
            ]
        }));
    });

    return new docx.Table({ rows });
}

// 创建废气污染物表格
function createWasteGasTable(wasteGas) {
    if (!wasteGas || wasteGas.length === 0) {
        return new docx.Paragraph({ text: "暂无废气污染物数据" });
    }

    const rows = [
        new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph("序号")] }),
                new docx.TableCell({ children: [new docx.Paragraph("污染物")] }),
                new docx.TableCell({ children: [new docx.Paragraph("产生量(吨/年)")] }),
                new docx.TableCell({ children: [new docx.Paragraph("排放量(吨/年)")] }),
                new docx.TableCell({ children: [new docx.Paragraph("去除效率(%)")] })
            ]
        })
    ];

    wasteGas.forEach((item, index) => {
        rows.push(new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph(String(index + 1))] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.name || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.generateAmount || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.emission || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(item.removalRate || '')] })
            ]
        }));
    });

    return new docx.Table({ rows });
}

// 创建方案表格
function createSolutionsTable(solutions) {
    if (!solutions || solutions.length === 0) {
        return new docx.Paragraph({ text: "暂无方案数据" });
    }

    const rows = [
        new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph("序号")] }),
                new docx.TableCell({ children: [new docx.Paragraph("方案名称")] }),
                new docx.TableCell({ children: [new docx.Paragraph("类型")] }),
                new docx.TableCell({ children: [new docx.Paragraph("投资(万元)")] }),
                new docx.TableCell({ children: [new docx.Paragraph("节能量(吨标煤)")] }),
                new docx.TableCell({ children: [new docx.Paragraph("年效益(万元)")] })
            ]
        })
    ];

    solutions.forEach((sol, index) => {
        rows.push(new docx.TableRow({
            children: [
                new docx.TableCell({ children: [new docx.Paragraph(String(index + 1))] }),
                new docx.TableCell({ children: [new docx.Paragraph(sol.name || '')] }),
                new docx.TableCell({ children: [new docx.Paragraph(sol.type === 'key' ? '重点方案' : '一般方案')] }),
                new docx.TableCell({ children: [new docx.Paragraph(String(sol.investment || ''))] }),
                new docx.TableCell({ children: [new docx.Paragraph(String(sol.energySaving || ''))] }),
                new docx.TableCell({ children: [new docx.Paragraph(String(sol.benefit || ''))] })
            ]
        }));
    });

    return new docx.Table({ rows });
}

// 生成结论
function generateConclusion() {
    const totalInvestment = appData.solutions.reduce((sum, s) => sum + s.investment, 0);
    const totalBenefit = appData.solutions.reduce((sum, s) => sum + s.benefit, 0);
    const totalEnergySaving = appData.solutions.reduce((sum, s) => sum + s.energySaving, 0);

    let conclusion = `通过本轮清洁生产审核，企业共产生清洁生产方案${appData.solutions.length}个，其中重点方案${appData.solutions.filter(s => s.type === 'key').length}个，一般方案${appData.solutions.filter(s => s.type === 'general').length}个。`;
    conclusion += `方案总投资约${totalInvestment.toFixed(2)}万元，预计年经济效益${totalBenefit.toFixed(2)}万元，年节约能源${totalEnergySaving.toFixed(2)}吨标煤。`;
    conclusion += `通过实施清洁生产方案，企业清洁生产水平将得到显著提升，达到行业先进水平。`;
    
    return conclusion;
}

// 辅助函数
function getIndustryName(type) {
    const industries = {
        'manufacturing': '制造业',
        'chemical': '化工行业',
        'textile': '纺织印染',
        'food': '食品加工',
        'electronics': '电子行业',
        'metallurgy': '冶金行业',
        'building': '建材行业',
        'other': '其他'
    };
    return industries[type] || type;
}

function getScaleName(scale) {
    const scales = {
        'large': '大型企业',
        'medium': '中型企业',
        'small': '小型企业',
        'micro': '微型企业'
    };
    return scales[scale] || scale;
}

// 通知提示
function showNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #1a5f7a, #2c8da8);
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-size: 14px;
        animation: slideInRight 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // 3秒后移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
