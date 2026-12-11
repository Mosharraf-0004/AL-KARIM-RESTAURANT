(function () {
  "use strict";

  angular.module("common").service("AuthService", AuthService);

  AuthService.$inject = ["$http", "$rootScope"];
  function AuthService($http, $rootScope) {
    var service = this;

    var SESSION_KEY = "alkarim_auth_session_v1";

    function loadSession() {
      try {
        var raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.token && parsed.user) {
            return parsed;
          }
        }
      } catch (e) {}
      return null;
    }

    function saveSession(session) {
      try {
        if (session && session.token && session.user) {
          localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      } catch (e) {}
      syncRootScope(session);
    }

    function syncRootScope(session) {
      var user = session && session.user ? session.user : null;
      $rootScope.currentUser = user;
      $rootScope.isAuthenticated = Boolean(user && session && session.token);
      $rootScope.isAdmin = Boolean(user && user.role === "admin");
    }

    var currentSession = loadSession();
    syncRootScope(currentSession);

    service.init = function () {
      currentSession = loadSession();
      syncRootScope(currentSession);

      if (currentSession && currentSession.token) {
        $http
          .get("/api/auth/me")
          .then(function (response) {
            if (response.data && response.data.user) {
              currentSession = {
                token: currentSession.token,
                user: response.data.user,
              };
              saveSession(currentSession);
            }
          })
          .catch(function (err) {
            if (err && err.status === 401) {
              service.logout();
            }
          });
      }
    };

    service.getCurrentUser = function () {
      return currentSession ? currentSession.user : null;
    };

    service.getToken = function () {
      return currentSession ? currentSession.token : null;
    };

    service.isAuthenticated = function () {
      return Boolean(currentSession && currentSession.token && currentSession.user);
    };

    service.isAdmin = function () {
      return Boolean(
        currentSession &&
          currentSession.user &&
          currentSession.user.role === "admin"
      );
    };

    service.loginUser = function (identifier, password) {
      return $http
        .post("/api/auth/login", {
          identifier: identifier,
          password: password,
        })
        .then(function (response) {
          var data = response.data || {};
          if (data.success && data.token && data.user) {
            currentSession = { token: data.token, user: data.user };
            saveSession(currentSession);
            return { success: true, user: data.user };
          }
          return {
            success: false,
            message: data.message || "Unable to sign in.",
          };
        })
        .catch(function (err) {
          return {
            success: false,
            message:
              (err && err.data && err.data.message) ||
              "Invalid user credentials. Please try again or register.",
          };
        });
    };

    service.registerUser = function (payload) {
      return $http
        .post("/api/auth/register", payload)
        .then(function (response) {
          var data = response.data || {};
          if (data.success && data.token && data.user) {
            currentSession = { token: data.token, user: data.user };
            saveSession(currentSession);
            return { success: true, user: data.user };
          }
          return {
            success: false,
            message: data.message || "Unable to register.",
          };
        })
        .catch(function (err) {
          return {
            success: false,
            message:
              (err && err.data && err.data.message) ||
              "Registration failed. Please check your details.",
          };
        });
    };

    service.loginAdmin = function (identifier, password) {
      return $http
        .post("/api/auth/admin/login", {
          identifier: identifier,
          password: password,
        })
        .then(function (response) {
          var data = response.data || {};
          if (data.success && data.token && data.user) {
            currentSession = { token: data.token, user: data.user };
            saveSession(currentSession);
            return { success: true, user: data.user };
          }
          return {
            success: false,
            message: data.message || "Invalid admin credentials.",
          };
        })
        .catch(function (err) {
          return {
            success: false,
            message:
              (err && err.data && err.data.message) ||
              "Invalid admin credentials.",
          };
        });
    };

    service.logout = function () {
      currentSession = null;
      saveSession(null);
    };
  }
})();
