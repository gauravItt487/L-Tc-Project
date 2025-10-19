var LogFactory = Class.create();
LogFactory.prototype = {
    initialize: function () { },

    createLogRecord: function (activityType, input) {
        // input: object with fields from UI e.g. {employee, department, distance, mode, date}
        var rec = {};
        rec.u_activity_type = activityType;
        rec.u_employee = input.employee || '';
        rec.u_department = input.department || '';
        rec.u_distance = input.distance || 0;
        rec.u_passengers = input.passengers || 1;
        rec.u_from = input.from || '';
        rec.u_to = input.to || '';
        rec.u_kwh = input.kwh || '';
        rec.u_log_date = input.log_date || new GlideDateTime().getValue();
        rec.u_notes = input.notes || '';
        return rec;
    },

    type: 'LogFactory'
};
