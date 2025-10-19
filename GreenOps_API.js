(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
    var body = request.body.data || request.body || {};
    // expected: { activity_type: 'car', employee: 'sys_user_sysid', department: 'Dept name', distance: '12', ...}
    if (!body.activity_type) {
        return response.setStatus(400).setBody({ error: 'activity_type required' });
    }

    var facade = new GreenOpsFacade();
    var res = facade.logAndCalculate(body.activity_type, body);

    if (res.success) {
        response.setStatus(201);
        response.setBody({
            success: true,
            log_sys_id: res.log_sys_id,
            emission: res.emission
        });
    } else {
        response.setStatus(500);
        response.setBody({ success: false, error: res.error || 'unknown' });
    }
})(request, response);
