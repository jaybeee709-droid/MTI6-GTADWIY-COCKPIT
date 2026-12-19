// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// MTI6 atomic flash receiver — DESIGN CODE, NOT DEPLOYED, NOT AUDITED.
/// Rules: owner-only initiation, allowlisted routers only, deadline,
/// min-profit check, exact repay amount+premium, no arbitrary calls,
/// no standing approvals (approve exact, reset to 0), reentrancy lock.
/// A failed check reverts the whole tx: loan never settles at a loss
/// beyond gas. Deploy only after fork tests + audit + Daniel tap.
interface IERC20 { function balanceOf(address) external view returns (uint256);
  function approve(address,uint256) external returns (bool);
  function allowance(address,address) external view returns (uint256);
  function transfer(address,uint256) external returns (bool); }

abstract contract Mti6FlashReceiver {
    address public immutable owner;
    address public immutable pool; // Aave Pool or Balancer Vault
    mapping(address => bool) public routerAllowlist;
    mapping(address => bool) public assetAllowlist; // no fee-on-transfer/rebasing assets
    bool private locked;
    uint256 public maxPrincipal; // owner-set hard cap

    event FlashExecuted(address asset, uint256 amount, uint256 premium, uint256 profit);
    event RouterSet(address router, bool ok); event AssetSet(address asset, bool ok);
    event MaxPrincipalSet(uint256 maxPrincipal);
    error NotOwner(); error NotPool(); error Locked(); error Deadline();
    error RouterNotAllowed(); error AssetNotAllowed(); error ProfitTooLow(); error OverCap();
    error BadArrays(); error TransferFailed(); error ZeroAddress(); error MinProfitZero();

    constructor(address _pool, uint256 _maxPrincipal) {
        if (_pool == address(0) || _maxPrincipal == 0) revert ZeroAddress();
        owner = msg.sender; pool = _pool; maxPrincipal = _maxPrincipal;
    }
    modifier onlyOwner() { if (msg.sender != owner) revert NotOwner(); _; }
    modifier nonReentrant() { if (locked) revert Locked(); locked = true; _; locked = false; }

    function setRouter(address r, bool ok) external onlyOwner {
        if (r == address(0)) revert ZeroAddress(); routerAllowlist[r] = ok; emit RouterSet(r, ok); }
    function setAsset(address a, bool ok) external onlyOwner {
        if (a == address(0)) revert ZeroAddress(); assetAllowlist[a] = ok; emit AssetSet(a, ok); }
    function setMaxPrincipal(uint256 m) external onlyOwner {
        if (m == 0) revert ZeroAddress(); maxPrincipal = m; emit MaxPrincipalSet(m); }

    /// Strategy hook: implement route swaps against allowlisted routers only.
    function _executeRoute(bytes calldata params) internal virtual;

    /// Aave V3 callback shape. Balancer variant mirrors with receiveFlashLoan.
    function executeOperation(
        address[] calldata assets, uint256[] calldata amounts,
        uint256[] calldata premiums, address initiator, bytes calldata params
    ) external nonReentrant returns (bool) {
        if (assets.length != 1 || amounts.length != 1 || premiums.length != 1) revert BadArrays();
        if (msg.sender != pool) revert NotPool();
        if (initiator != address(this)) revert NotOwner();
        (uint256 deadline, uint256 minProfit, address router) =
            abi.decode(params, (uint256, uint256, address));
        if (block.timestamp > deadline || deadline > block.timestamp + 10 minutes) revert Deadline();
        if (minProfit == 0) revert MinProfitZero();
        if (!assetAllowlist[assets[0]]) revert AssetNotAllowed();
        if (!routerAllowlist[router]) revert RouterNotAllowed();
        if (amounts[0] > maxPrincipal) revert OverCap();
        uint256 before = IERC20(assets[0]).balanceOf(address(this));
        _executeRoute(params);
        uint256 owed = amounts[0] + premiums[0];
        uint256 afterBal = IERC20(assets[0]).balanceOf(address(this));
        if (afterBal < before + premiums[0] + minProfit) revert ProfitTooLow(); // before already includes principal
        // Exact approval only; reset first for USDT-style tokens that
        // reject non-zero -> non-zero approve. Pool pulls exactly owed.
        if (IERC20(assets[0]).allowance(address(this), pool) != 0
            && !IERC20(assets[0]).approve(pool, 0)) revert TransferFailed();
        if (!IERC20(assets[0]).approve(pool, owed)) revert TransferFailed();
        emit FlashExecuted(assets[0], amounts[0], premiums[0], afterBal - before - premiums[0]);
        return true;
    }
    /// Rescue only owner, only idle funds (never during a loan: locked).
    function rescue(address token, uint256 amt) external onlyOwner {
        if (locked) revert Locked();
        if (token == address(0)) revert ZeroAddress();
        if (!IERC20(token).transfer(owner, amt)) revert TransferFailed();
    }
}
