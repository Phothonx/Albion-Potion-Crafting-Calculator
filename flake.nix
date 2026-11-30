{
  description = "Albion potion calculator devshell";

  inputs = {
    # should be declared in USER registry with the nixos option:
    # nix.registry.nixpkgs.flake = inputs.nixpkgs;
    nixpkgs.url = "github:nixos/nixpkgs/nixos-unstable";
    # this is not mandatory but it will ensure this version of nixpkgs is always present on your computer
    # by using the same as your system
  };

  outputs = {
    self,
    nixpkgs,
    ...
  }: let
    systems = [
      "x86_64-linux"
    ];

    lib = nixpkgs.lib;

    pkgsFor = lib.genAttrs systems (
      system:
        import nixpkgs {
          inherit system;
          config.allowUnfree = true;
        }
    );

    forEachSystem = f: lib.genAttrs systems (system: f pkgsFor.${system});
  in {
    devShells = forEachSystem (pkgs: {
      default = pkgs.mkShell {
        packages = [pkgs.nodejs_24];
      };
    });
  };
}
