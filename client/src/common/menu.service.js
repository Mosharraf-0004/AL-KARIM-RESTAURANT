(function () {
  "use strict";

  angular.module("common").service("MenuService", MenuService);

  MenuService.$inject = ["$http", "$q"];
  function MenuService($http, $q) {
    var service = this;

    service.getCategories = function () {
      return $http.get("/api/menu/categories").then(function (response) {
        return response.data;
      });
    };

    service.getAllMenuItems = function () {
      return $http.get("/api/menu/admin/items").then(function (response) {
        return response.data;
      });
    };

    service.getMenuItems = function (category) {
      var cat = encodeURIComponent(category || "");
      return $http
        .get("/api/menu/category/" + cat)
        .then(function (response) {
          return response.data;
        });
    };

    service.getMenuItem = function (shortName) {
      if (!shortName) {
        return $q.reject("No shortName provided");
      }
      return $http
        .get("/api/menu/items/" + encodeURIComponent(shortName))
        .then(function (response) {
          return response.data;
        });
    };

    service.doesMenuItemExist = function (shortName) {
      return service
        .getMenuItem(shortName)
        .then(function () {
          return true;
        })
        .catch(function () {
          return false;
        });
    };

    // Admin helpers
    service.toggleItemAvailability = function (shortName) {
      return $http
        .patch(
          "/api/menu/items/" +
            encodeURIComponent(shortName || "") +
            "/availability"
        )
        .then(function (response) {
          return response.data;
        });
    };

    service.updateItemPrice = function (shortName, newPrice) {
      return $http
        .patch(
          "/api/menu/items/" + encodeURIComponent(shortName || "") + "/price",
          { price_large: Number(newPrice) }
        )
        .then(function (response) {
          return response.data;
        });
    };

    service.addMenuItem = function (newItem) {
      return $http.post("/api/menu/items", newItem).then(function (response) {
        return response.data;
      });
    };

    service.resetDefaultMenu = function () {
      return $http.post("/api/menu/reset").then(function (response) {
        return response.data;
      });
    };
  }
})();
