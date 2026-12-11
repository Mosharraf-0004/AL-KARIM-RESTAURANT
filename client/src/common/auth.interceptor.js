(function () {
  "use strict";

  angular.module("common").factory("authHttpInterceptor", AuthHttpInterceptor);

  AuthHttpInterceptor.$inject = ["$rootScope", "$q", "$injector"];
  function AuthHttpInterceptor($rootScope, $q, $injector) {
    var SESSION_KEY = "alkarim_auth_session_v1";

    function getStoredToken() {
      try {
        var raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          return parsed && parsed.token ? parsed.token : null;
        }
      } catch (e) {}
      return null;
    }

    return {
      request: function (config) {
        if (config.url && config.url.indexOf("/api/") === 0) {
          var token = getStoredToken();
          if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = "Bearer " + token;
          }
        }
        return config;
      },

      responseError: function (rejection) {
        if (
          rejection &&
          rejection.status === 401 &&
          rejection.config &&
          rejection.config.url &&
          rejection.config.url.indexOf("/api/") === 0 &&
          rejection.config.url.indexOf("/api/auth/") === -1
        ) {
          try {
            localStorage.removeItem(SESSION_KEY);
          } catch (e) {}
          $rootScope.currentUser = null;
          $rootScope.isAuthenticated = false;
          $rootScope.isAdmin = false;
          $injector.get("$state").go("login");
        }
        return $q.reject(rejection);
      },
    };
  }
})();
