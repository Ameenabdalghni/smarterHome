class Res {
  constructor(success, message, data = null , errors = []) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.errors = errors;
  }

  static success(message, data = null , errors = []) {
    return new Res(true, message, data , errors);
  }

  static error(message, data = null , errors = []) {
    return new Res(false, message, data , errors);
  }
}

module.exports = Res;