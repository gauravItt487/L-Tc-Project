function($http, spUtil) {
    var c = this;
    c.log = {};

    c.submitLog = function () {
        var payload = {
            activity_type: c.log.mode,
            distance: c.log.distance
        };

        $http.post('/api/x_greenops/greenops/log', payload)
            .then(function (response) {
                c.message = 'Commute logged successfully! CO₂ emission: ' + response.data.result.emission + ' kg';
                c.log = {};
            })
            .catch(function (error) {
                c.message = 'Error logging commute.';
                console.error(error);
            });
    };
}
