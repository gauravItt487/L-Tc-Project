var GreenOpsDashboardUtils = Class.create();
GreenOpsDashboardUtils.prototype = {
    getLeaderboard: function () {
        var result = [];
        var gr = new GlideAggregate('u_greenops_log');
        gr.groupBy('u_employee');
        gr.addAggregate('SUM', 'u_emission');
        gr.orderByAggregate('SUM', 'u_emission');
        gr.query();
        while (gr.next()) {
            result.push({
                employee: gr.u_employee.getDisplayValue(),
                totalEmission: parseFloat(gr.getAggregate('SUM', 'u_emission'))
            });
        }
        return result;
    },
    type: 'GreenOpsDashboardUtils'
};
