# @ckb-ccc/connector

## 2.4.3

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/libp2p@0.3.6
  - @ckb-ccc/ccc@1.3.10

## 2.4.2

### Patch Changes

- [#669](https://github.com/ckb-devrel/ccc/pull/669) [`77f760a`](https://github.com/ckb-devrel/ccc/commit/77f760a429d0bb7db24e326ad3d805b6c7b161e1) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Keep the Connector's WebRTC transport compatible with the refreshed libp2p dependency graph.
- Updated dependencies []:
  - @ckb-ccc/libp2p@0.3.5
  - @ckb-ccc/ccc@1.3.9

## 2.4.1

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/libp2p@0.3.4
  - @ckb-ccc/ccc@1.3.8

## 2.4.1-next.0

### Patch Changes

- [#637](https://github.com/ckb-devrel/ccc/pull/637) [`a449a45`](https://github.com/ckb-devrel/ccc/commit/a449a45505f50cd9672056b2607df6304ae0c89a) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Publish all public packages together after merging master into next-major so their workspace dependencies use the corresponding prerelease versions.
- Updated dependencies [[`a449a45`](https://github.com/ckb-devrel/ccc/commit/a449a45505f50cd9672056b2607df6304ae0c89a), [`1bcc9e2`](https://github.com/ckb-devrel/ccc/commit/1bcc9e21e3aa215d8f4704929fa57ea4f00a0c24)]:
  - @ckb-ccc/ccc@2.0.0-next.2
  - @ckb-ccc/libp2p@0.3.4-next.0

## 2.4.0

### Minor Changes

- [#555](https://github.com/ckb-devrel/ccc/pull/555) [`6118633`](https://github.com/ckb-devrel/ccc/commit/6118633d17fa8d6e91b5b3573f7057738995689b) Thanks [@yixyxiu](https://github.com/yixyxiu)! - feat(connector): add localization support
  
  - New `locale` property on `<ccc-connector>` and `ccc.Provider`; English by default, `zh-Hans` built in. The value must be an exact built-in tag; anything else falls back to English.
  - `ccc.connectorLocales` lists the built-in language tags at runtime.
  - Fee rate options are selected by a stable id instead of their display label.
  - Errors raised by the connector itself (camera access, Khie pairing) are translated at render time via `ConnectorError`.

### Patch Changes

- [#631](https://github.com/ckb-devrel/ccc/pull/631) [`1c28847`](https://github.com/ckb-devrel/ccc/commit/1c288470881d5ca376f587cffdf24fb15c3eb59f) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Upgrade the Khie WebRTC transport to v7 together with compatible libp2p and registrar interfaces.

- [#633](https://github.com/ckb-devrel/ccc/pull/633) [`0fb264a`](https://github.com/ckb-devrel/ccc/commit/0fb264a7c8b338e55c977a99bbb815679717c0bd) Thanks [@Hanssen0-Alter-Ego](https://github.com/Hanssen0-Alter-Ego)! - Ignore malformed or unavailable saved connection data so the connector can mount without a saved wallet selection.
- Updated dependencies [[`1c28847`](https://github.com/ckb-devrel/ccc/commit/1c288470881d5ca376f587cffdf24fb15c3eb59f)]:
  - @ckb-ccc/libp2p@0.3.3
  - @ckb-ccc/ccc@1.3.7

## 2.3.2

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/libp2p@0.3.2
  - @ckb-ccc/ccc@1.3.6

## 2.3.1

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/libp2p@0.3.1
  - @ckb-ccc/ccc@1.3.5

## 2.3.0

### Minor Changes

- [#552](https://github.com/ckb-devrel/ccc/pull/552) [`ab98c7a`](https://github.com/ckb-devrel/ccc/commit/ab98c7a772226cef78e865f6b37e83e7e2f57d66) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add a `hideKhie` option to hide the Khie wallet connection entry.

### Patch Changes

- [#554](https://github.com/ckb-devrel/ccc/pull/554) [`c544a91`](https://github.com/ckb-devrel/ccc/commit/c544a9102098771cd54cf8708b91c1ac9afc6cde) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Refine the Khie pairing code presentation by displaying "Tap to copy pairing code" and "Open Wallet", and centering them below the QR code.

## 2.2.4

### Patch Changes

- [#550](https://github.com/ckb-devrel/ccc/pull/550) [`087c24a`](https://github.com/ckb-devrel/ccc/commit/087c24a0336bf923a3bdadb1ed1769daf0bdd0bd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add an Open pill beside the connector pairing endpoint with a launch-attempt hint.

- [#550](https://github.com/ckb-devrel/ccc/pull/550) [`cd3d8b7`](https://github.com/ckb-devrel/ccc/commit/cd3d8b7db0a4662851fe4907902f7fb69fce3da6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Maintain the paired Khie peer connection while fetching signer info and awaiting connect approval.

## 2.2.4-next.0

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/libp2p@0.3.1-next.0
  - @ckb-ccc/ccc@2.0.0-next.1

## 2.2.3

### Patch Changes

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`a8be9c4`](https://github.com/ckb-devrel/ccc/commit/a8be9c4e8a4df2e7ef3a685bc3bb185620d341a3) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Prefer the browser's native `BarcodeDetector` for QR scanning when available,
  while retaining the existing decoder as a fallback.

- [#547](https://github.com/ckb-devrel/ccc/pull/547) [`8b0a8b5`](https://github.com/ckb-devrel/ccc/commit/8b0a8b50dff0b5ddd8b21c15d5ce1cb8ac4842f0) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Add a relay connection controller that selects an available relay and keeps it
  connected with availability-aware retries. Khie now restores relay and paired
  peer connectivity after network changes.
- Updated dependencies [[`7d5781b`](https://github.com/ckb-devrel/ccc/commit/7d5781be9dc48dc0439d173f6aa45f2281c3ac8c), [`8b0a8b5`](https://github.com/ckb-devrel/ccc/commit/8b0a8b50dff0b5ddd8b21c15d5ce1cb8ac4842f0)]:
  - @ckb-ccc/libp2p@0.3.0
  - @ckb-ccc/ccc@1.3.4

## 2.2.2

### Patch Changes

- [#538](https://github.com/ckb-devrel/ccc/pull/538) [`272dd4e`](https://github.com/ckb-devrel/ccc/commit/272dd4e1c4cbd4e2027d78379b92cb25df9f111d) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Show the Khie pairing guidance for every invalid endpoint input instead of
  exposing low-level parsing errors.
- Updated dependencies [[`272dd4e`](https://github.com/ckb-devrel/ccc/commit/272dd4e1c4cbd4e2027d78379b92cb25df9f111d)]:
  - @ckb-ccc/libp2p@0.2.1

## 2.2.1

### Patch Changes

- [#535](https://github.com/ckb-devrel/ccc/pull/535) [`0544688`](https://github.com/ckb-devrel/ccc/commit/054468841296d39cf4a510b576dbeec06dbcfae5) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update the QR scanner dependency.

## 2.2.0

### Minor Changes

- [#532](https://github.com/ckb-devrel/ccc/pull/532) [`47bd5cb`](https://github.com/ckb-devrel/ccc/commit/47bd5cb4fb23949ab01a7300ce1de2dc7ea61e40) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Improve long-lived Khie connections by redialing known addresses for every
  JSON-RPC stream, sharing address updates with Identify Push, and retaining
  learned addresses for the session.

- [#534](https://github.com/ckb-devrel/ccc/pull/534) [`5564e08`](https://github.com/ckb-devrel/ccc/commit/5564e089c02750c36c65d8a67a71394d36821e08) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Clarify the Khie connection flow and link to the active Khie endpoint for
  learning more or using a local wallet.

- [#532](https://github.com/ckb-devrel/ccc/pull/532) [`3fddda3`](https://github.com/ckb-devrel/ccc/commit/3fddda3d1ec1b6d2c693b77431c04c2d0167b781) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Improve Khie reconnection across disconnects and page suspension, preserving
  active pairings and restoring direct connections when possible.

### Patch Changes

- Updated dependencies [[`47bd5cb`](https://github.com/ckb-devrel/ccc/commit/47bd5cb4fb23949ab01a7300ce1de2dc7ea61e40), [`3fddda3`](https://github.com/ckb-devrel/ccc/commit/3fddda3d1ec1b6d2c693b77431c04c2d0167b781)]:
  - @ckb-ccc/libp2p@0.2.0
  - @ckb-ccc/ccc@1.3.3

## 2.1.1

### Patch Changes

- [#529](https://github.com/ckb-devrel/ccc/pull/529) [`aa56eb0`](https://github.com/ckb-devrel/ccc/commit/aa56eb011ece822549bd6a5af73f5159014297d9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Improve Khie QR code scan reliability with a standards-compliant quiet zone and high-contrast rendering.

- [#527](https://github.com/ckb-devrel/ccc/pull/527) [`0cc00e8`](https://github.com/ckb-devrel/ccc/commit/0cc00e83f75f10954cc428c794de2a4d82046957) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Render connected signer addresses independently from balance lookup failures or delays.

## 2.1.0

### Minor Changes

- [#525](https://github.com/ckb-devrel/ccc/pull/525) [`f8c79a5`](https://github.com/ckb-devrel/ccc/commit/f8c79a5dc6f60a52b286b5caa744f00ad2d0ffb4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - Improve Khie connection fallback and path selection. Allow configuring the
  default Relay and add the `hide-mark` Connector attribute.

### Patch Changes

- Updated dependencies [[`f8c79a5`](https://github.com/ckb-devrel/ccc/commit/f8c79a5dc6f60a52b286b5caa744f00ad2d0ffb4), [`58b3b4d`](https://github.com/ckb-devrel/ccc/commit/58b3b4d307f5eb65f5f710127cb3bd5bf3191d22)]:
  - @ckb-ccc/libp2p@0.1.0
  - @ckb-ccc/ccc@1.3.2

## 2.0.0

### Major Changes

- [#498](https://github.com/ckb-devrel/ccc/pull/498) [`230cf6c`](https://github.com/ckb-devrel/ccc/commit/230cf6c870680faeb560628aa989d92ba66ddf10) Thanks [@Hanssen0](https://github.com/Hanssen0)! - refactor(connector): require a controlled borrowed Client, emit bubbling select-client requests for network and fee-rate changes, and remove Client ownership from the Web Component lifecycle

### Minor Changes

- [#503](https://github.com/ckb-devrel/ccc/pull/503) [`7e38c51`](https://github.com/ckb-devrel/ccc/commit/7e38c51a38d45e92b96639bdce575880ba88ee9b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): add Khie peer-to-peer wallet connections, supporting pairing
  codes from either the wallet or the connector.

### Patch Changes

- [#503](https://github.com/ckb-devrel/ccc/pull/503) [`2001c3b`](https://github.com/ckb-devrel/ccc/commit/2001c3b47c1eca82485621e3541c393b5ccf6a3e) Thanks [@Hanssen0](https://github.com/Hanssen0)! - refactor(connector): emit owned wallet and signer connections, remove deprecated compatibility APIs, require setClient callers to transfer Client ownership, and release connections from the React Provider.
  
  See the [Connector 2.0 migration guide](https://docs.ckbccc.com/en/docs/migration/connector-v2)
  for the required `setClient`, connection event, Client ownership, and removed
  property changes.

- [#490](https://github.com/ckb-devrel/ccc/pull/490) [`251232a`](https://github.com/ckb-devrel/ccc/commit/251232abcae0320eb9b991b5f8a05b655f45d426) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(connector): prevent stale wallet and signer requests from overwriting the latest connection state
- Updated dependencies [[`d32d14e`](https://github.com/ckb-devrel/ccc/commit/d32d14e8c06e3673828ab2bf2a4d6495d045e541)]:
  - @ckb-ccc/libp2p@0.0.2
  - @ckb-ccc/ccc@1.3.1

## 1.3.0

### Minor Changes

- [#482](https://github.com/ckb-devrel/ccc/pull/482) [`403ac43`](https://github.com/ckb-devrel/ccc/commit/403ac439826c2b028ee8360881b9d723ca123509) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): styling variables for hovered button

### Patch Changes

- Updated dependencies [[`9b5e9c6`](https://github.com/ckb-devrel/ccc/commit/9b5e9c6439f0bbb4c24f9e8bd99e94c3c374dff1)]:
  - @ckb-ccc/ccc@1.3.0

## 1.2.0

### Minor Changes

- [#479](https://github.com/ckb-devrel/ccc/pull/479) [`63288b6`](https://github.com/ckb-devrel/ccc/commit/63288b6df8caabe3b82c68c73a69895dcf385870) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): Add a fee rate selection scene

  The connected-wallet view now includes a built-in fee-rate selector above the
  Manage action, with economy, automatic network recommendations, and custom
  values.

### Patch Changes

- [#481](https://github.com/ckb-devrel/ccc/pull/481) [`8da7601`](https://github.com/ckb-devrel/ccc/commit/8da76014fd946e5b59314aef3b30d0ca84b05d6c) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): replace mobit with nervdao
- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.8

## 1.1.7
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.7

## 1.1.7-next.0
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.7-next.0

## 1.1.6
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.6

## 1.1.5
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.5

## 1.1.4
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.4

## 1.1.3
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.3

## 1.1.2
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.2

## 1.1.1
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.2.1

## 1.1.0
### Minor Changes



- [#381](https://github.com/ckb-devrel/ccc/pull/381) [`46cc045`](https://github.com/ckb-devrel/ccc/commit/46cc045a3eefe9ba6625482dc7f740a0c59c99d4) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore: bump packages


### Patch Changes

- Updated dependencies [[`46cc045`](https://github.com/ckb-devrel/ccc/commit/46cc045a3eefe9ba6625482dc7f740a0c59c99d4)]:
  - @ckb-ccc/ccc@1.2.0

## 1.0.34
### Patch Changes



- [#379](https://github.com/ckb-devrel/ccc/pull/379) [`f01a05b`](https://github.com/ckb-devrel/ccc/commit/f01a05bab332d9f4e0cf7f84aecfd688f8e9f346) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore: bump pnpm to v11.8.0

- Updated dependencies [[`f01a05b`](https://github.com/ckb-devrel/ccc/commit/f01a05bab332d9f4e0cf7f84aecfd688f8e9f346)]:
  - @ckb-ccc/ccc@1.1.26

## 1.0.33
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.25

## 1.0.32
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.24

## 1.0.31
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.23

## 1.0.30
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.22

## 1.0.29
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.21

## 1.0.28
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.20

## 1.0.27
### Patch Changes



- [#290](https://github.com/ckb-devrel/ccc/pull/290) [`1b9b197`](https://github.com/ckb-devrel/ccc/commit/1b9b19754002461bbd37677a7a44a15c31fd537f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - chore(deps): bump dependency version with `--latest`

- Updated dependencies [[`1b9b197`](https://github.com/ckb-devrel/ccc/commit/1b9b19754002461bbd37677a7a44a15c31fd537f)]:
  - @ckb-ccc/ccc@1.1.19

## 1.0.26
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.18

## 1.0.25
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.17

## 1.0.24
### Patch Changes



- [#282](https://github.com/ckb-devrel/ccc/pull/282) [`d4fb021`](https://github.com/ckb-devrel/ccc/commit/d4fb021472a83b7871fd44824e9bb786cc412252) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore(deps): bump dependency version

- Updated dependencies [[`d4fb021`](https://github.com/ckb-devrel/ccc/commit/d4fb021472a83b7871fd44824e9bb786cc412252)]:
  - @ckb-ccc/ccc@1.1.16

## 1.0.23
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.15

## 1.0.22
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.14

## 1.0.21
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.13

## 1.0.19
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.11

## 1.0.18
### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.10

## 1.0.17

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.9

## 1.0.16

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.8

## 1.0.11

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.3

## 1.0.10

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.2

## 1.0.9

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.1.1

## 1.0.8

### Patch Changes

- Updated dependencies [[`8c97c85`](https://github.com/ckb-devrel/ccc/commit/8c97c851db4a2d940c7e59116ca7620cfd0afae1)]:
  - @ckb-ccc/ccc@1.1.0

## 1.0.7

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.7

## 1.0.6

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.6

## 1.0.5

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.5

## 1.0.4

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.4

## 1.0.3

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.3

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@1.0.1

## 1.0.0

### Major Changes

- [#107](https://github.com/ckb-devrel/ccc/pull/107) [`b99f55f`](https://github.com/ckb-devrel/ccc/commit/b99f55f74e64106391ce53f7d0bd0fa7522023cc) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: molecule

### Patch Changes

- Updated dependencies [[`b99f55f`](https://github.com/ckb-devrel/ccc/commit/b99f55f74e64106391ce53f7d0bd0fa7522023cc)]:
  - @ckb-ccc/ccc@1.0.0

## 0.0.19

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.18

## 0.0.18

### Patch Changes

- Updated dependencies [[`d9affcc`](https://github.com/ckb-devrel/ccc/commit/d9affcc01c7b839b227e4d79bcb66e717577502a)]:
  - @ckb-ccc/ccc@0.0.17

## 0.0.17

### Patch Changes

- [#62](https://github.com/ckb-devrel/ccc/pull/62) [`543c765`](https://github.com/ckb-devrel/ccc/commit/543c76523b3864f2203631762c27b8fc4c942cd7) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): Powered by CCC

- [#69](https://github.com/ckb-devrel/ccc/pull/69) [`8824ff2`](https://github.com/ckb-devrel/ccc/commit/8824ff27af3b76186f1a7d6db8c907cd66f09d6a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Client.waitTransaction

- [#70](https://github.com/ckb-devrel/ccc/pull/70) [`acfc050`](https://github.com/ckb-devrel/ccc/commit/acfc0502cd6beb48b9310dec8411dcd630507366) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): websocket transport

- [#96](https://github.com/ckb-devrel/ccc/pull/96) [`e63a06e`](https://github.com/ckb-devrel/ccc/commit/e63a06ee75ac8595208d216dec88a4228c465e23) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: support doge signer

- [#67](https://github.com/ckb-devrel/ccc/pull/67) [`c092988`](https://github.com/ckb-devrel/ccc/commit/c092988e7765b9ac79498d6bd72a6a2f62859b6f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): auto fee rate

- [#60](https://github.com/ckb-devrel/ccc/pull/60) [`e904963`](https://github.com/ckb-devrel/ccc/commit/e904963a16f12c410d861eb3ae01b87d68cb3e34) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: support Xverse

- Updated dependencies [[`8824ff2`](https://github.com/ckb-devrel/ccc/commit/8824ff27af3b76186f1a7d6db8c907cd66f09d6a), [`acfc050`](https://github.com/ckb-devrel/ccc/commit/acfc0502cd6beb48b9310dec8411dcd630507366), [`e63a06e`](https://github.com/ckb-devrel/ccc/commit/e63a06ee75ac8595208d216dec88a4228c465e23), [`c092988`](https://github.com/ckb-devrel/ccc/commit/c092988e7765b9ac79498d6bd72a6a2f62859b6f), [`e904963`](https://github.com/ckb-devrel/ccc/commit/e904963a16f12c410d861eb3ae01b87d68cb3e34)]:
  - @ckb-ccc/ccc@0.0.16

## 0.0.17-alpha.10

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.9

## 0.0.17-alpha.9

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.8

## 0.0.17-alpha.8

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.7

## 0.0.17-alpha.7

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.6

## 0.0.17-alpha.6

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.5

## 0.0.17-alpha.5

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.4

## 0.0.17-alpha.4

### Patch Changes

- [#70](https://github.com/ckb-devrel/ccc/pull/70) [`acfc050`](https://github.com/ckb-devrel/ccc/commit/acfc0502cd6beb48b9310dec8411dcd630507366) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): websocket transport

- Updated dependencies [[`acfc050`](https://github.com/ckb-devrel/ccc/commit/acfc0502cd6beb48b9310dec8411dcd630507366)]:
  - @ckb-ccc/ccc@0.0.16-alpha.3

## 0.0.17-alpha.3

### Patch Changes

- [#69](https://github.com/ckb-devrel/ccc/pull/69) [`8824ff2`](https://github.com/ckb-devrel/ccc/commit/8824ff27af3b76186f1a7d6db8c907cd66f09d6a) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Client.waitTransaction

- [#67](https://github.com/ckb-devrel/ccc/pull/67) [`c092988`](https://github.com/ckb-devrel/ccc/commit/c092988e7765b9ac79498d6bd72a6a2f62859b6f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): auto fee rate

- Updated dependencies [[`8824ff2`](https://github.com/ckb-devrel/ccc/commit/8824ff27af3b76186f1a7d6db8c907cd66f09d6a), [`c092988`](https://github.com/ckb-devrel/ccc/commit/c092988e7765b9ac79498d6bd72a6a2f62859b6f)]:
  - @ckb-ccc/ccc@0.0.16-alpha.2

## 0.0.17-alpha.2

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.16-alpha.1

## 0.0.17-alpha.1

### Patch Changes

- [#62](https://github.com/ckb-devrel/ccc/pull/62) [`543c765`](https://github.com/ckb-devrel/ccc/commit/543c76523b3864f2203631762c27b8fc4c942cd7) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): Powered by CCC

## 0.0.17-alpha.0

### Patch Changes

- [#60](https://github.com/ckb-devrel/ccc/pull/60) [`e904963`](https://github.com/ckb-devrel/ccc/commit/e904963a16f12c410d861eb3ae01b87d68cb3e34) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: support Xverse

- Updated dependencies [[`e904963`](https://github.com/ckb-devrel/ccc/commit/e904963a16f12c410d861eb3ae01b87d68cb3e34)]:
  - @ckb-ccc/ccc@0.0.16-alpha.0

## 0.0.16

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.15

## 0.0.15

### Patch Changes

- [`2483637`](https://github.com/ckb-devrel/ccc/commit/2483637c89a2e012ed6408d8cabc123b8a45faa9) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(connector): animation

## 0.0.14

### Patch Changes

- [#56](https://github.com/ckb-devrel/ccc/pull/56) [`b4aa690`](https://github.com/ckb-devrel/ccc/commit/b4aa69085d69fc0953629fd907212922d7d106dd) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): manage button

- [#56](https://github.com/ckb-devrel/ccc/pull/56) [`f13f4d3`](https://github.com/ckb-devrel/ccc/commit/f13f4d319ca66b571029a65e945e3a038bfeea25) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Signer.findTransactions

- [#48](https://github.com/ckb-devrel/ccc/pull/48) [`4fb114b`](https://github.com/ckb-devrel/ccc/commit/4fb114bc421c7250eed7388c16f1c026875153e6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(okx): make okx wallet happy

- [#54](https://github.com/ckb-devrel/ccc/pull/54) [`3f49876`](https://github.com/ckb-devrel/ccc/commit/3f49876826f5a9eeff8d14c7d8d7b9cf2cea0f32) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(connector): useless back button

- [#53](https://github.com/ckb-devrel/ccc/pull/53) [`32bffff`](https://github.com/ckb-devrel/ccc/commit/32bffff407934ec5d16bf7c5701b128d8b29c452) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): select client

- Updated dependencies [[`f13f4d3`](https://github.com/ckb-devrel/ccc/commit/f13f4d319ca66b571029a65e945e3a038bfeea25), [`4fb114b`](https://github.com/ckb-devrel/ccc/commit/4fb114bc421c7250eed7388c16f1c026875153e6)]:
  - @ckb-ccc/ccc@0.0.14

## 0.0.14-alpha.3

### Patch Changes

- [#54](https://github.com/ckb-devrel/ccc/pull/54) [`3f49876`](https://github.com/ckb-devrel/ccc/commit/3f49876826f5a9eeff8d14c7d8d7b9cf2cea0f32) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(connector): useless back button

## 0.0.14-alpha.2

### Patch Changes

- [#53](https://github.com/ckb-devrel/ccc/pull/53) [`32bffff`](https://github.com/ckb-devrel/ccc/commit/32bffff407934ec5d16bf7c5701b128d8b29c452) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(connector): select client

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.14-alpha.2

## 0.0.14-alpha.1

### Patch Changes

- [#48](https://github.com/ckb-devrel/ccc/pull/48) [`4fb114b`](https://github.com/ckb-devrel/ccc/commit/4fb114bc421c7250eed7388c16f1c026875153e6) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(okx): make okx wallet happy

- Updated dependencies [[`4fb114b`](https://github.com/ckb-devrel/ccc/commit/4fb114bc421c7250eed7388c16f1c026875153e6)]:
  - @ckb-ccc/ccc@0.0.14-alpha.1

## 0.0.14-alpha.0

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.14-alpha.0

## 0.0.13

### Patch Changes

- [`6d62032`](https://github.com/ckb-devrel/ccc/commit/6d620326f42f8c48eff9deb95578cf28d7bf5c97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): recordCells should not add usableCells

- [`3658797`](https://github.com/ckb-devrel/ccc/commit/3658797e67c42c56b20fa66481d0455ed019e69f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): node.js websocket

- [#25](https://github.com/ckb-devrel/ccc/pull/25) [`69c10fd`](https://github.com/ckb-devrel/ccc/commit/69c10fdfcd507433c13b15d17015dca4687afb97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(utxo-global): switchNetwork

- [`44c7fee`](https://github.com/ckb-devrel/ccc/commit/44c7feed37369836268fba21884418682f15254b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): completeInputs

- [`079e20e`](https://github.com/ckb-devrel/ccc/commit/079e20ef14cf9a7c06bbaddf3e92cbfbb005da11) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): more APIs. Since parsing.

- [`ed154d1`](https://github.com/ckb-devrel/ccc/commit/ed154d189e239907ad686ec51ac8133b6d5eb895) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Signer.findCells

- Updated dependencies [[`6d62032`](https://github.com/ckb-devrel/ccc/commit/6d620326f42f8c48eff9deb95578cf28d7bf5c97), [`3658797`](https://github.com/ckb-devrel/ccc/commit/3658797e67c42c56b20fa66481d0455ed019e69f), [`69c10fd`](https://github.com/ckb-devrel/ccc/commit/69c10fdfcd507433c13b15d17015dca4687afb97), [`44c7fee`](https://github.com/ckb-devrel/ccc/commit/44c7feed37369836268fba21884418682f15254b), [`079e20e`](https://github.com/ckb-devrel/ccc/commit/079e20ef14cf9a7c06bbaddf3e92cbfbb005da11), [`ed154d1`](https://github.com/ckb-devrel/ccc/commit/ed154d189e239907ad686ec51ac8133b6d5eb895)]:
  - @ckb-ccc/ccc@0.0.13

## 0.0.13-alpha.8

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.13-alpha.8

## 0.0.13-alpha.7

### Patch Changes

- [`079e20e`](https://github.com/ckb-devrel/ccc/commit/079e20ef14cf9a7c06bbaddf3e92cbfbb005da11) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): more APIs. Since parsing.

- [`ed154d1`](https://github.com/ckb-devrel/ccc/commit/ed154d189e239907ad686ec51ac8133b6d5eb895) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): Signer.findCells

- Updated dependencies [[`079e20e`](https://github.com/ckb-devrel/ccc/commit/079e20ef14cf9a7c06bbaddf3e92cbfbb005da11), [`ed154d1`](https://github.com/ckb-devrel/ccc/commit/ed154d189e239907ad686ec51ac8133b6d5eb895)]:
  - @ckb-ccc/ccc@0.0.13-alpha.7

## 0.0.13-alpha.6

### Patch Changes

- [#25](https://github.com/ckb-devrel/ccc/pull/25) [`69c10fd`](https://github.com/ckb-devrel/ccc/commit/69c10fdfcd507433c13b15d17015dca4687afb97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(utxo-global): switchNetwork

- [`44c7fee`](https://github.com/ckb-devrel/ccc/commit/44c7feed37369836268fba21884418682f15254b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): completeInputs

- Updated dependencies [[`69c10fd`](https://github.com/ckb-devrel/ccc/commit/69c10fdfcd507433c13b15d17015dca4687afb97), [`44c7fee`](https://github.com/ckb-devrel/ccc/commit/44c7feed37369836268fba21884418682f15254b)]:
  - @ckb-ccc/ccc@0.0.13-alpha.6

## 0.0.13-alpha.5

### Patch Changes

- [`6d62032`](https://github.com/ckb-devrel/ccc/commit/6d620326f42f8c48eff9deb95578cf28d7bf5c97) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(core): recordCells should not add usableCells

- Updated dependencies [[`6d62032`](https://github.com/ckb-devrel/ccc/commit/6d620326f42f8c48eff9deb95578cf28d7bf5c97)]:
  - @ckb-ccc/ccc@0.0.13-alpha.5

## 0.0.13-alpha.4

### Patch Changes

- [`3658797`](https://github.com/ckb-devrel/ccc/commit/3658797e67c42c56b20fa66481d0455ed019e69f) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat(core): node.js websocket

- Updated dependencies [[`3658797`](https://github.com/ckb-devrel/ccc/commit/3658797e67c42c56b20fa66481d0455ed019e69f)]:
  - @ckb-ccc/ccc@0.0.13-alpha.4

## 0.0.13-alpha.3

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.13-alpha.3

## 0.0.13-alpha.2

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.13-alpha.2

## 0.0.13-alpha.1

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.13-alpha.1

## 0.0.13-alpha.0

### Patch Changes

- Updated dependencies []:
  - @ckb-ccc/ccc@0.0.13-alpha.0

## 0.0.12

### Patch Changes

- [`6bee006`](https://github.com/ckb-devrel/ccc/commit/6bee006fbcb96986c65ca4d2d896fca21db2503b) Thanks [@Hanssen0](https://github.com/Hanssen0)! - fix(connector): catch connecting error

- [`591e779`](https://github.com/ckb-devrel/ccc/commit/591e7794ce3d07ceaad55b7a80d2277fe0aa9fe7) Thanks [@Hanssen0](https://github.com/Hanssen0)! - feat: custom SignersController

- Updated dependencies [[`591e779`](https://github.com/ckb-devrel/ccc/commit/591e7794ce3d07ceaad55b7a80d2277fe0aa9fe7)]:
  - @ckb-ccc/ccc@0.0.12

## 0.0.12-alpha.7

### Patch Changes

- fix(connector): catch connecting error
  - @ckb-ccc/ccc@0.0.12-alpha.7
