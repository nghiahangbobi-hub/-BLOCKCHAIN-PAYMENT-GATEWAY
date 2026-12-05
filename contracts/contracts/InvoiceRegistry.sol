// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {PaymentGatewayCore} from "./PaymentGatewayCore.sol";

/// @notice Standalone create/read registry for local development before token integration.
contract InvoiceRegistry is PaymentGatewayCore {}
