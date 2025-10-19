var GreenOpsFacade = Class.create();
GreenOpsFacade.prototype = {
    initialize: function () {
        this.calc = CarbonCalculator.getInstance();
        this.factory = new LogFactory();
    },

    /**
     * logAndCalculate(activityType, payload)
     * payload: {employee, department, distance, passengers, kwh, from, to, log_date, notes}
     */
    logAndCalculate: function (activityType, payload) {
        var result = { success: false };

        try {
            // 1. Build record data
            var recData = this.factory.createLogRecord(activityType, payload);

            // 2. Calculate emission
            var calcRes = this.calc.calculate(activityType, {
                distance: recData.u_distance,
                passengers: recData.u_passengers,
                kwh: recData.u_kwh,
                from: recData.u_from,
                to: recData.u_to
            });

            // 3. Insert log
            var gr = new GlideRecord('u_greenops_log');
            gr.initialize();
            gr.setValue('u_activity_type', recData.u_activity_type);
            gr.setValue('u_employee', recData.u_employee);
            gr.setValue('u_department', recData.u_department);
            gr.setValue('u_distance', recData.u_distance);
            gr.setValue('u_passengers', recData.u_passengers);
            gr.setValue('u_kwh', recData.u_kwh);
            gr.setValue('u_from', recData.u_from);
            gr.setValue('u_to', recData.u_to);
            gr.setValue('u_notes', recData.u_notes);
            gr.setValue('u_log_date', recData.u_log_date);
            gr.setValue('u_emission', calcRes.emission);
            if (calcRes.factor_sys_id) gr.setValue('u_factor', calcRes.factor_sys_id);
            var sysId = gr.insert();

            // 4. update department score (simple approach: accumulate)
            this._updateDepartmentScore(recData.u_department, calcRes.emission);

            result = { success: true, log_sys_id: sysId, emission: calcRes.emission };
        } catch (e) {
            gs.error('GreenOpsFacade.logAndCalculate error: ' + e);
            result = { success: false, error: e.toString() };
        }

        return result;
    },

    _updateDepartmentScore: function (dept, emission) {
        if (!dept) return;
        var gr = new GlideRecord('u_greenops_score');
        gr.addQuery('u_department', dept);
        gr.query();
        if (gr.next()) {
            var total = parseFloat(gr.getValue('u_total_emission')) || 0;
            total += parseFloat(emission) || 0;
            gr.setValue('u_total_emission', total);
            // sample green score: inverse scaled
            var score = Math.max(0, 100 - Math.round(total / 10));
            gr.setValue('u_green_score', score);
            gr.setValue('u_last_updated', new GlideDateTime());
            gr.update();
        } else {
            gr.initialize();
            gr.setValue('u_department', dept);
            gr.setValue('u_total_emission', emission);
            var score = Math.max(0, 100 - Math.round(emission / 10));
            gr.setValue('u_green_score', score);
            gr.setValue('u_last_updated', new GlideDateTime());
            gr.insert();
        }
    },

    type: 'GreenOpsFacade'
};
