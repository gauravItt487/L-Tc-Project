var CarbonCalculator = (function () {
    var instance;

    function CarbonCalculator() {
        // private - cache of factors {activityType: {factor_value, unit, updated}}
        this.factorCache = {};
    }

    CarbonCalculator.prototype._loadFactor = function (activityType) {
        if (this.factorCache[activityType]) return this.factorCache[activityType];

        var gr = new GlideRecord('u_greenops_factor');
        gr.addQuery('u_activity_type', activityType);
        gr.query();
        if (gr.next()) {
            var f = {
                factor_value: parseFloat(gr.getValue('u_factor_value')) || 0,
                unit: gr.getValue('u_unit') || '',
                sys_id: gr.getValue('sys_id'),
                updated: gr.getValue('sys_updated_on')
            };
            this.factorCache[activityType] = f;
            return f;
        }
        return null;
    };

    CarbonCalculator.prototype.calculate = function (activityType, payload) {
        // payload: { distance, passengers, duration, from, to, ... }
        var factor = this._loadFactor(activityType);
        if (!factor) {
            gs.warn('CarbonCalculator: factor not found for ' + activityType);
            return { emission: 0, reason: 'factor_not_found' };
        }

        // Basic default formulas by activityType (Strategy-like)
        var emission = 0;
        switch (activityType) {
            case 'car':
            case 'taxi':
                // factor assumed in kg CO2 per km
                var distance = parseFloat(payload.distance) || 0;
                var passengers = parseFloat(payload.passengers) || 1;
                emission = (factor.factor_value * distance) / Math.max(1, passengers);
                break;

            case 'train':
                // factor in kg CO2 per passenger-km
                var km = parseFloat(payload.distance) || 0;
                emission = factor.factor_value * km;
                break;

            case 'flight':
                // Simplified: factor applied to km (consider short/long haul in future)
                var kmf = parseFloat(payload.distance) || 0;
                emission = factor.factor_value * kmf;
                break;

            case 'electricity':
                // payload.kwh
                var kwh = parseFloat(payload.kwh) || 0;
                emission = factor.factor_value * kwh; // kg CO2
                break;

            default:
                // generic distance based
                var d = parseFloat(payload.distance) || 0;
                emission = factor.factor_value * d;
        }

        // Round
        emission = Math.round(emission * 1000) / 1000;

        return {
            emission: emission,
            unit: factor.unit || 'kg',
            factor_sys_id: factor.sys_id
        };
    };

    return {
        getInstance: function () {
            if (!instance) instance = new CarbonCalculator();
            return instance;
        }
    };
})();
